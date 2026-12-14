const {
    IdempotencyRepository
} = require('../repositories');

const {
    sequelize
} = require('../config/database');

const {
    gerarHash
} = require('../utils/hash');

const AppError = require('../utils/AppError');

class IdempotencyService {

    constructor(
        repository = new IdempotencyRepository()
    ) {
        this.repository = repository;
    }

    async executar(
        operacao,
        identidade,
        executarOperacao
    ) {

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

        const chave = operacao.chave_operacao;

        const hash = gerarHash(operacao);

        return sequelize.transaction(
            async transaction => {

                const reservada =
                    await this.repository.reservar({
                        chave_operacao: chave,

                        profissional_id:
                            identidade.profissional_id,

                        dispositivo_id:
                            identidade.dispositivo_id,

                        hash_requisicao: hash

                    }, transaction);

                if (!reservada) {

                    const existente =
                        await this.repository.buscarComBloqueio(
                            chave,
                            transaction
                        );

                    if (!existente) {

                        throw new AppError(
                            'Operacao indisponivel',
                            409,
                            'OPERATION_UNAVAILABLE'
                        );
                    }

                    const mesmaIdentidade =
                        existente.profissional_id ===
                            identidade.profissional_id &&
                        existente.dispositivo_id ===
                            identidade.dispositivo_id;

                    if (!mesmaIdentidade) {

                        throw new AppError(
                            'Operacao nao autorizada',
                            403,
                            'OPERATION_FORBIDDEN'
                        );
                    }

                    if (
                        existente.hash_requisicao !== hash
                    ) {

                        throw new AppError(
                            'Chave reutilizada com dados diferentes',
                            409,
                            'IDEMPOTENCY_CONFLICT'
                        );
                    }

                    if (
                        existente.status === 'CONCLUIDO' ||
                        existente.status === 'ERRO'
                    ) {

                        return {
                            status_http: existente.status_http,
                            resposta: existente.resposta,
                            repetida: true
                        };
                    }

                    throw new AppError(
                        'Operacao em processamento',
                        409,
                        'OPERATION_IN_PROGRESS'
                    );
                }

                const resultado =
                    await executarOperacao(transaction);

                const concluida =
                    await this.repository.concluir(
                        chave,
                        resultado.resposta,
                        resultado.status_http,
                        transaction
                    );

                if (!concluida) {

                    throw new Error(
                        'Falha ao concluir idempotencia'
                    );
                }

                return {
                    ...resultado,
                    repetida: false
                };
            }
        );
    }
}

module.exports = IdempotencyService;
