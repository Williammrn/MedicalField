const {
    obterBanco
} = require('../database/connection.cjs');

const {
    obterIdentidade
} = require('./identidade.cjs');

const {
    obterSessao
} = require('./auth.cjs');

const {
    requisitar
} = require('./api.cjs');

const {
    executarPush
} = require('./sync-push.cjs');

const {
    baixarMedicamentos
} = require('./sync-pull.cjs');

const conexao = require('./conexao.cjs');


const AuditRepository = require(
    '../repositories/audit.cjs'
);

const MappingRepository = require(
    '../repositories/mapping.cjs'
);

const auditRepository = new AuditRepository();
const auditMapping = new MappingRepository();

async function enviarAuditoria() {

    const identidade = obterIdentidade();

    const registros = auditRepository.listarPendentes(
        identidade.profissional_id,
        identidade.dispositivo_id
    );

    let enviados = 0;

    for (const registro of registros) {

        const servico = registro.entidade === 'pessoa'
            ? 'PEOPLE'
            : 'MEDICAL';

        const dados = {

            id: registro.id,

            operacao: registro.operacao,

            entidade: registro.entidade,

            entidade_id: registro.entidade_id
                ? auditMapping.resolver(
                    registro.entidade,
                    registro.entidade_id
                )
                : null,

            resultado: registro.resultado === 'SUCCESS'
                ? 'SUCESSO'
                : 'ERRO',

            modo: registro.modo_conexao,

            data_hora: registro.data_hora
        };

        await requisitar(
            servico,
            'POST',
            '/log',
            dados
        );

        auditRepository.marcarSincronizado(
            registro.id
        );

        enviados++;
    }

    return enviados;
}

let executando = false;
let ultimaSincronizacao = null;
let ultimoErro = null;

function obterStatus() {

    const identidade = obterIdentidade();

    const registros = obterBanco().prepare(`
        SELECT
            status,
            COUNT(*) AS total
        FROM outbox
        WHERE profissional_id = ?
          AND dispositivo_id = ?
        GROUP BY status
    `).all(
        identidade.profissional_id,
        identidade.dispositivo_id
    );

    const totais = {

        PENDING: 0,

        PROCESSING: 0,

        SYNCED: 0,

        ERROR: 0,

        CONFLICT: 0
    };

    for (const registro of registros) {

        totais[registro.status] = registro.total;
    }

    return {

        modo: conexao.obterModo(),

        executando,

        ultimaSincronizacao,

        ultimoErro,

        pendentes: totais.PENDING,

        processando: totais.PROCESSING,

        sincronizados: totais.SYNCED,

        erros: totais.ERROR,

        conflitos: totais.CONFLICT
    };
}

async function sincronizar() {

    obterIdentidade();

    if (executando) {

        return {
            sucesso: false,
            mensagem: 'Sincronizacao em andamento'
        };
    }

    if (conexao.obterModo() !== 'ONLINE') {

        return {
            sucesso: false,
            mensagem: 'Aplicativo em modo offline'
        };
    }

    executando = true;
    ultimoErro = null;

    try {

        await requisitar(
            'AUTH',
            'GET',
            '/auth/me'
        );

        const push = await executarPush();

        const medicamentos =
            await baixarMedicamentos();

        const status = obterStatus();

        if (
            push.interrompido ||
            status.pendentes > 0 ||
            status.processando > 0 ||
            status.erros > 0 ||
            status.conflitos > 0
        ) {

            ultimoErro =
                'Existem operacoes nao confirmadas';

            return {
                sucesso: false,
                enviados: push.enviados,
                medicamentos,
                mensagem: ultimoErro
            };
        }

        const auditorias = await enviarAuditoria();

        ultimaSincronizacao =
            new Date().toISOString();

        return {

            sucesso: true,

            enviados: push.enviados,

            auditorias,

            medicamentos
        };

    } catch {

        ultimoErro =
            'Sincronizacao interrompida. Verifique a conexao e a sessao.';

        return {

            sucesso: false,

            mensagem: ultimoErro
        };

    } finally {

        executando = false;
    }
}

async function sincronizarAutomaticamente() {

    const sessao = obterSessao();

    if (
        executando ||
        conexao.obterModo() !== 'ONLINE' ||
        !sessao?.access_token ||
        sessao.access_expira_em <= Date.now()
    ) {
        return;
    }

    const status = obterStatus();

    const identidade = obterIdentidade();

    const auditorias = auditRepository.listarPendentes(
        identidade.profissional_id,
        identidade.dispositivo_id
    );

    if (status.pendentes > 0 || auditorias.length > 0) {

        await sincronizar();
    }
}

module.exports = {

    obterStatus,

    sincronizar,

    sincronizarAutomaticamente
};
