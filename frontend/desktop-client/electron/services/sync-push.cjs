const {
    obterBanco
} = require('../database/connection.cjs');

const {
    executarTransacao
} = require('../database/transaction.cjs');

const {
    obterIdentidade
} = require('./identidade.cjs');

const {
    requisitar
} = require('./api.cjs');

const {
    obterSessao
} = require('./auth.cjs');

const conexao = require('./conexao.cjs');

const MappingRepository = require(
    '../repositories/mapping.cjs'
);

const mapping = new MappingRepository();

function listarPendentes(identidade) {

    return obterBanco().prepare(`
        SELECT *
        FROM outbox
        WHERE profissional_id = ?
          AND dispositivo_id = ?
          AND status = 'PENDING'
        ORDER BY prioridade, criado_em, id
        LIMIT 100
    `).all(
        identidade.profissional_id,
        identidade.dispositivo_id
    );
}

function resolverDependencia(entidade, id) {

    const pendente = obterBanco().prepare(`
        SELECT id
        FROM outbox
        WHERE entidade = ?
          AND entidade_id = ?
          AND operacao = 'INSERT'
          AND status <> 'SYNCED'
        LIMIT 1
    `).get(entidade, id);

    if (pendente) {
        throw new Error('Dependencia ainda nao sincronizada');
    }

    return mapping.resolver(entidade, id);
}

function prepararOperacao(registro) {

    const dados = JSON.parse(registro.payload);

    let atendimentoId = null;

    if (registro.entidade === 'prontuario') {

        dados.pessoa_id = resolverDependencia(
            'pessoa',
            dados.pessoa_id
        );
    }

    if (
        registro.entidade === 'atendimento' &&
        registro.operacao === 'INSERT'
    ) {

        dados.prontuario_id = resolverDependencia(
            'prontuario',
            dados.prontuario_id
        );
    }

    if (
        registro.entidade === 'medicamento_administrado' ||
        registro.entidade === 'procedimento'
    ) {

        atendimentoId = resolverDependencia(
            'atendimento',
            dados.atendimento_id
        );

        delete dados.atendimento_id;
    }

    const entidadeId = registro.operacao === 'INSERT'
        ? registro.entidade_id
        : resolverDependencia(
            registro.entidade,
            registro.entidade_id
        );

    const operacao = {

        chave_operacao: registro.id,

        entidade: registro.entidade,

        entidade_id: entidadeId,

        operacao: registro.operacao,

        dados,

        data_hora: registro.criado_em
    };

    if (atendimentoId) {

        operacao.atendimento_id = atendimentoId;
    }

    return operacao;
}

function registrarTentativa(id) {

    obterBanco().prepare(`
        UPDATE outbox
        SET
            tentativas = tentativas + 1,
            ultima_tentativa_em = ?
        WHERE id = ?
          AND status = 'PENDING'
    `).run(
        new Date().toISOString(),
        id
    );
}

function marcarFalha(id, status, mensagem) {

    obterBanco().prepare(`
        UPDATE outbox
        SET
            status = ?,
            ultimo_erro = ?
        WHERE id = ?
    `).run(
        status,
        mensagem,
        id
    );
}

function confirmar(registro, resultado) {

    executarTransacao(db => {

        if (
            registro.operacao === 'INSERT' &&
            ['pessoa', 'prontuario'].includes(
                registro.entidade
            )
        ) {

            const idServidor =
                resultado.resposta?.id_servidor;

            if (
                typeof idServidor !== 'string' ||
                !idServidor
            ) {
                throw new Error('ID do servidor ausente');
            }

            mapping.salvar(
                registro.entidade,
                registro.entidade_id,
                idServidor
            );
        }

        db.prepare(`
            UPDATE outbox
            SET
                status = 'SYNCED',
                sincronizado_em = ?,
                ultimo_erro = NULL
            WHERE id = ?
              AND status = 'PENDING'
        `).run(
            new Date().toISOString(),
            registro.id
        );
    });
}

async function executarPush() {

    const identidade = obterIdentidade();

    const sessaoInicial = obterSessao();

    const pendentes = listarPendentes(identidade);

    let enviados = 0;
    let interrompido = false;

    for (const registro of pendentes) {

        if (
            conexao.obterModo() !== 'ONLINE' ||
            obterSessao() !== sessaoInicial
        ) {
            interrompido = true;
            break;
        }

        try {

            const operacao = prepararOperacao(registro);

            registrarTentativa(registro.id);

            const resposta = await requisitar(

                registro.servico,

                'POST',

                '/sync/push',

                {
                    operacoes: [operacao]
                }
            );

            const resultado =
                resposta.resultados?.[0];

            if (
                !resultado ||
                resultado.chave_operacao !== registro.id
            ) {
                throw new Error('Resposta nao reconhecida');
            }

            const status = resultado.status_http;

            if (status === 200 || status === 201) {

                confirmar(registro, resultado);

                enviados++;

            } else {

                console.error('[SYNC] Operacao recusada', {
                    entidade: registro.entidade,
                    operacao: registro.operacao,
                    status,
                    codigo: resultado.resposta?.codigo
                });

                marcarFalha(

                    registro.id,

                    status === 409
                        ? 'CONFLICT'
                        : status >= 500 ||
                          status === 401 ||
                          status === 403
                            ? 'PENDING'
                            : 'ERROR',

                    `Operacao recusada: ${status}${
        resultado.resposta?.codigo
            ? ' - ' + resultado.resposta.codigo
            : ''
    }`
                );

                interrompido = true;

                break;
            }

        } catch (erro) {

            console.error('[SYNC] Falha no envio', {
                entidade: registro.entidade,
                operacao: registro.operacao,
                tipo: erro.name,
                status: erro.response?.status,
                codigo: erro.code
            });

            marcarFalha(
                registro.id,
                'PENDING',
                erro.message === 'Dependencia ainda nao sincronizada'
        ? 'Dependencia ainda nao sincronizada'
        : 'Envio nao confirmado'
            );

            interrompido = true;

            break;
        }
    }

    return {
        enviados,
        interrompido
    };
}

module.exports = {
    executarPush
};
