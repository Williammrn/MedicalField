
const audit = require('./audit.cjs');


const {
    buscarPessoaRemota
} = require('./pessoa-remota.cjs');

const { randomUUID } = require('node:crypto');

const PessoaRepository = require(
    '../repositories/pessoa.cjs'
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
    validarCPF
} = require('../utils/cpf.cjs');

const repository = new PessoaRepository();
const outbox = new OutboxRepository();

function normalizarCPF(valor) {

    const cpf = String(valor || '')
        .replace(/\D/g, '');

    if (!validarCPF(cpf)) {

        throw new Error('CPF invalido');
    }

    return cpf;
}

async function buscarPorCPF(valor) {

    obterIdentidade();

    const cpf = normalizarCPF(valor);

    const paciente =
        repository.buscarPorCPF(cpf) ||
        await buscarPessoaRemota(cpf);

    obterIdentidade();

    audit.registrar(
        'CONSULTA',
        'pessoa',
        paciente?.id ?? null
    );

    return paciente;
}

async function cadastrar(dados) {

    const identidade = obterIdentidade();

    const cpf = normalizarCPF(dados.cpf);

    const nome = String(dados.nome || '').trim();

    const nascimento = String(
        dados.data_nascimento || ''
    );

    if (!nome || nome.length > 150) {

        throw new Error('Nome invalido');
    }

    const data = new Date(
        `${nascimento}T00:00:00Z`
    );

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(nascimento) ||
        Number.isNaN(data.getTime()) ||
        data.toISOString().slice(0, 10) !== nascimento ||
        data > new Date()
    ) {

        throw new Error('Data de nascimento invalida');
    }

    const pessoa = {

        id: randomUUID(),
        cpf,
        nome,
        data_nascimento: nascimento,
        sexo: dados.sexo || null,
        telefone: dados.telefone || null,
        endereco: dados.endereco || null
    };

    if (pessoa.sexo && pessoa.sexo.length > 30) {
        throw new Error('Sexo invalido');
    }

    if (pessoa.telefone && pessoa.telefone.length > 20) {
        throw new Error('Telefone invalido');
    }

    const { obterSessao } = require('./auth.cjs');
    const conexao = require('./conexao.cjs');

    const sessaoInicial = obterSessao();
    const modoInicial = conexao.obterModo();

    const local = repository.buscarPorCPF(cpf);

    if (local) {
        return local;
    }

    if (modoInicial === 'ONLINE') {

        const remoto = await buscarPessoaRemota(cpf);

        if (
            obterSessao() !== sessaoInicial ||
            conexao.obterModo() !== modoInicial
        ) {
            throw new Error('Sessao ou conexao alterada');
        }

        if (remoto) {
            return remoto;
        }
    }

    return executarTransacao(() => {

        const existente =
            repository.buscarPorCPF(cpf);

        if (existente) {

            return existente;
        }

        const paciente = repository.criar(pessoa);

        outbox.adicionar({

            servico: 'PEOPLE',
            entidade: 'pessoa',
            entidade_id: paciente.id,

            ...identidade,

            operacao: 'INSERT',
            payload: pessoa,
            prioridade: 10
        });

        return paciente;
    });
}

module.exports = {
    buscarPorCPF,
    cadastrar
};
