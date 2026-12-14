const { randomUUID } = require('node:crypto');

const MedicamentoRepository = require(
    '../repositories/medicamento.cjs'
);

const ProcedimentoRepository = require(
    '../repositories/procedimento.cjs'
);

const AtendimentoRepository = require(
    '../repositories/atendimento.cjs'
);

const OutboxRepository = require(
    '../repositories/outbox.cjs'
);

const {
    obterBanco
} = require('../database/connection.cjs');

const {
    executarTransacao
} = require('../database/transaction.cjs');

const {
    obterIdentidade
} = require('./identidade.cjs');

const medicamentos = new MedicamentoRepository();
const procedimentos = new ProcedimentoRepository();
const atendimentos = new AtendimentoRepository();
const outbox = new OutboxRepository();

function texto(valor, limite, obrigatorio = false) {

    if (valor != null && typeof valor !== 'string') {
        throw new Error('Texto invalido');
    }

    const resultado = (valor || '').trim();

    if (obrigatorio && !resultado) {
        throw new Error('Campo obrigatorio');
    }

    if (resultado.length > limite) {
        throw new Error('Limite de caracteres excedido');
    }

    return resultado || null;
}

function verificarAtendimento(id, exigirAberto = true) {

    const identidade = obterIdentidade();

    const atendimento = atendimentos.buscarPorId(id);

    if (
        !atendimento ||
        atendimento.profissional_id !== identidade.profissional_id
    ) {
        throw new Error('Atendimento nao encontrado');
    }

    if (exigirAberto && atendimento.status !== 'ABERTO') {
        throw new Error('Atendimento ja finalizado');
    }

    return { identidade, atendimento };
}

function listarMedicamentos() {

    obterIdentidade();

    return medicamentos.listarAtivos();
}

function registrarMedicamento(atendimentoId, dados) {

    return executarTransacao(() => {

        const { identidade } =
            verificarAtendimento(atendimentoId);

        const medicamento =
            medicamentos.buscarPorId(dados.medicamento_id);

        if (!medicamento || !medicamento.ativo) {
            throw new Error('Medicamento invalido');
        }

        const dose = String(dados.dose ?? '').trim();

        if (
            !/^\d+(\.\d+)?$/.test(dose) ||
            !Number.isFinite(Number(dose)) ||
            Number(dose) <= 0
        ) {
            throw new Error('Valor registrado invalido');
        }

        const payload = {

            id: randomUUID(),

            medicamento_id: medicamento.id,

            dose,

            unidade: texto(dados.unidade, 30, true),

            via_administracao: texto(
                dados.via_administracao, 50, true
            ),

            data_hora: new Date().toISOString(),

            observacoes: texto(dados.observacoes, 2000)
        };

        const registro = medicamentos.registrar({

            ...payload,

            atendimento_id: atendimentoId
        });

        outbox.adicionar({

            servico: 'MEDICAL',
            entidade: 'medicamento_administrado',
            entidade_id: registro.id,

            ...identidade,

            operacao: 'INSERT',

            payload: {
                ...payload,
                atendimento_id: atendimentoId
            },

            prioridade: 40
        });

        return registro;
    });
}

function registrarProcedimento(atendimentoId, dados) {

    return executarTransacao(() => {

        const { identidade } =
            verificarAtendimento(atendimentoId);

        const payload = {

            id: randomUUID(),

            descricao: texto(
                dados.descricao, 2000, true
            ),

            data_hora: new Date().toISOString(),

            observacoes: texto(dados.observacoes, 2000)
        };

        const registro = procedimentos.registrar({

            ...payload,

            atendimento_id: atendimentoId
        });

        outbox.adicionar({

            servico: 'MEDICAL',
            entidade: 'procedimento',
            entidade_id: registro.id,

            ...identidade,

            operacao: 'INSERT',

            payload: {
                ...payload,
                atendimento_id: atendimentoId
            },

            prioridade: 40
        });

        return registro;
    });
}

function consultar(atendimentoId) {

    const { atendimento } =
        verificarAtendimento(atendimentoId, false);

    return {

        atendimento,

        medicamentos:
            medicamentos.listarPorAtendimento(atendimentoId),

        procedimentos:
            procedimentos.listarPorAtendimento(atendimentoId)
    };
}

function finalizar(atendimentoId) {

    return executarTransacao(() => {

        const {
            identidade,
            atendimento
        } = verificarAtendimento(atendimentoId);

        const agora = new Date().toISOString();

        if (
            Date.parse(agora) <
            Date.parse(atendimento.data_hora_inicio)
        ) {
            throw new Error('Horario de finalizacao invalido');
        }

        const resultado = obterBanco().prepare(`
            UPDATE atendimentos
            SET
                status = 'FINALIZADO',
                data_hora_fim = ?,
                atualizado_em = ?,
                versao = versao + 1
            WHERE id = ?
              AND status = 'ABERTO'
              AND versao = ?
        `).run(
            agora,
            agora,
            atendimentoId,
            atendimento.versao
        );

        if (resultado.changes !== 1) {
            throw new Error('Conflito de versao');
        }

        outbox.adicionar({

            servico: 'MEDICAL',
            entidade: 'atendimento',
            entidade_id: atendimentoId,

            ...identidade,

            operacao: 'FINALIZACAO',

            payload: {
                data_hora_fim: agora,
                versao_base: atendimento.versao
            },

            prioridade: 50
        });

        return atendimentos.buscarPorId(atendimentoId);
    });
}

module.exports = {
    listarMedicamentos,
    registrarMedicamento,
    registrarProcedimento,
    consultar,
    finalizar
};
