const {
    UniqueConstraintError
} = require('sequelize');

const {
    PessoaRepository,
    EventoSincronizacaoRepository
} = require('../repositories');

const IdempotencyService =
    require('./IdempotencyService');

const {
    syncPushSchema,
    syncPullSchema
} = require('../validators/syncValidator');

const AppError = require('../utils/AppError');

class SyncService {

    constructor(
        pessoaRepository = new PessoaRepository(),

        eventoRepository =
            new EventoSincronizacaoRepository(),

        idempotencyService =
            new IdempotencyService()
    ) {

        this.pessoaRepository = pessoaRepository;

        this.eventoRepository = eventoRepository;

        this.idempotencyService = idempotencyService;
    }

    validarIdentidade(identidade) {

        if (
            !identidade?.profissional_id ||
            !identidade?.dispositivo_id
        ) {

            throw new AppError(
                'Dispositivo autenticado obrigatorio',
                403,
                'DEVICE_REQUIRED'
            );
        }
    }

    async push(body, identidade) {

        this.validarIdentidade(identidade);

        const { operacoes } =
            syncPushSchema.parse(body);

        const resultados = [];

        for (const operacao of operacoes) {

            try {

                const resultado =
                    await this.idempotencyService.executar(
                        operacao,
                        identidade,
                        transaction =>
                            this.processarOperacao(
                                operacao,
                                transaction
                            )
                    );

                resultados.push({
                    chave_operacao:
                        operacao.chave_operacao,

                    ...resultado
                });

            } catch (error) {

                const erroConhecido =
                    error instanceof AppError;

                const duplicado =
                    error instanceof UniqueConstraintError;

                resultados.push({

                    chave_operacao:
                        operacao.chave_operacao,

                    status_http: erroConhecido
                        ? error.statusCode
                        : duplicado ? 409 : 500,

                    repetida: false,

                    resposta: {
                        codigo: erroConhecido
                            ? error.codigo
                            : duplicado
                                ? 'IDENTIFIER_CONFLICT'
                                : 'SYNC_ERROR',

                        mensagem: erroConhecido
                            ? error.message
                            : duplicado
                                ? 'Identificador em conflito'
                                : 'Falha ao sincronizar operacao'
                    }
                });

                if (!erroConhecido && !duplicado) {
                    console.error(
                        '[SYNC]',
                        error.name
                    );
                }
            }
        }

        const sucessos = resultados.filter(
            item =>
                item.status_http >= 200 &&
                item.status_http < 300
        ).length;

        return {
            total: resultados.length,
            sucessos,
            falhas: resultados.length - sucessos,
            resultados
        };
    }

    async processarOperacao(operacao, transaction) {

        switch (operacao.operacao) {

            case 'INSERT':
                return this.inserirPessoa(
                    operacao,
                    transaction
                );

            case 'UPDATE':
                return this.atualizarPessoa(
                    operacao,
                    transaction
                );

            default:
                throw new AppError(
                    'Operacao nao suportada',
                    400,
                    'INVALID_OPERATION'
                );
        }
    }

    async inserirPessoa(operacao, transaction) {

        const { pessoa, criada } =
            await this.pessoaRepository.criarOuRecuperar({
                ...operacao.dados,
                id: operacao.entidade_id
            }, transaction);

        const versao =
            await this.pessoaRepository.buscarVersao(
                pessoa.id,
                transaction
            );

        return {

            status_http: criada ? 201 : 200,

            resposta: {

                status: criada
                    ? 'CRIADO'
                    : 'JA_EXISTENTE',

                id_local: operacao.entidade_id,

                id_servidor: pessoa.id,

                versao,

                pessoa: pessoa.toJSON()
            }
        };
    }

    async atualizarPessoa(operacao, transaction) {

        const resultado =
            await this.pessoaRepository.atualizarComVersao(
                operacao.entidade_id,
                operacao.dados,
                operacao.versao_base,
                transaction
            );

        if (
            resultado.status === 'NAO_ENCONTRADO'
        ) {

            throw new AppError(
                'Paciente nao encontrado',
                404,
                'PESSOA_NOT_FOUND'
            );
        }

        if (resultado.status === 'CONFLITO') {

            throw new AppError(
                'Paciente alterado no servidor',
                409,
                'VERSION_CONFLICT'
            );
        }

        const versao =
            await this.pessoaRepository.buscarVersao(
                resultado.pessoa.id,
                transaction
            );

        return {

            status_http: 200,

            resposta: {
                status: 'ATUALIZADO',

                id_servidor:
                    resultado.pessoa.id,

                versao,

                pessoa:
                    resultado.pessoa.toJSON()
            }
        };
    }

    async pull(query, identidade) {

        this.validarIdentidade(identidade);

        const { cursor, limit } =
            syncPullSchema.parse(query);

        const registros =
            await this.eventoRepository.buscarAposSequencia(
                cursor,
                limit + 1
            );

        const possuiMais =
            registros.length > limit;

        const eventos = registros
            .slice(0, limit)
            .map(evento => ({
                ...evento.toJSON(),
                sequencia: String(evento.sequencia)
            }));

        const proximoCursor =
            eventos.length > 0
                ? eventos[eventos.length - 1].sequencia
                : cursor;

        return {
            cursor_anterior: cursor,
            proximo_cursor: proximoCursor,
            possui_mais: possuiMais,
            total: eventos.length,
            eventos
        };
    }
}

module.exports = SyncService;
