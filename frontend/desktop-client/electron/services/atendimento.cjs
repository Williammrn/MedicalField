const { randomUUID } = require('node:crypto');

const PessoaRepository = require(
    '../repositories/pessoa.cjs'
);

const ProntuarioRepository = require(
    '../repositories/prontuario.cjs'
);

const AtendimentoRepository = require(
    '../repositories/atendimento.cjs'
);

const OutboxRepository = require(
    '../repositories/outbox.cjs'
);

const {
    executarTransacao
} = require('../database/transaction.cjs');

const {
    obterIdentidade
} = require('./identidade.cjs');

const {
    validarAtendimento
} = require('../utils/atendimento.cjs');

const pessoas = new PessoaRepository();
const prontuarios = new ProntuarioRepository();
const atendimentos = new AtendimentoRepository();
const outbox = new OutboxRepository();

function criar(pessoaId, dados) {

    const identidade = obterIdentidade();

    const campos = validarAtendimento(dados);

    return executarTransacao(() => {

        const pessoa = pessoas.buscarPorId(pessoaId);

        if (!pessoa) {
            throw new Error('Paciente nao encontrado');
        }

        let prontuario =
            prontuarios.buscarPorPessoa(pessoaId);

        if (!prontuario) {

            prontuario = prontuarios.criar(pessoaId);

            outbox.adicionar({

                servico: 'MEDICAL',
                entidade: 'prontuario',
                entidade_id: prontuario.id,

                ...identidade,

                operacao: 'INSERT',

                payload: {
                    id: prontuario.id,
                    pessoa_id: pessoaId
                },

                prioridade: 20
            });
        }

        const agora = new Date().toISOString();

        const payload = {

            id: randomUUID(),

            prontuario_id: prontuario.id,

            data_hora_inicio: agora,

            ...campos
        };

        const atendimento = atendimentos.criar({

            ...payload,
            ...identidade,

            status: 'ABERTO',
            versao: 1,

            criado_em: agora,
            atualizado_em: agora
        });

        outbox.adicionar({

            servico: 'MEDICAL',
            entidade: 'atendimento',
            entidade_id: atendimento.id,

            ...identidade,

            operacao: 'INSERT',
            payload,

            prioridade: 30
        });

        return atendimento;
    });
}

function listar() {

    const identidade = obterIdentidade();

    return atendimentos.listarPorProfissional(
        identidade.profissional_id
    );
}

function buscarPorId(id) {

    const identidade = obterIdentidade();

    const atendimento = atendimentos.buscarPorId(id);

    if (
        !atendimento ||
        atendimento.profissional_id !== identidade.profissional_id
    ) {
        throw new Error('Atendimento nao encontrado');
    }

    return atendimento;
}

module.exports = {
    criar,
    listar,
    buscarPorId
};
