const {
    requisitar
} = require('./api.cjs');

const {
    obterSessao
} = require('./auth.cjs');

const {
    executarTransacao
} = require('../database/transaction.cjs');

const PessoaRepository = require(
    '../repositories/pessoa.cjs'
);

const conexao = require('./conexao.cjs');

const pessoas = new PessoaRepository();

async function buscarPessoaRemota(cpf) {

    if (conexao.obterModo() !== 'ONLINE') {
        return null;
    }

    const sessaoInicial = obterSessao();

    let pessoa;

    try {

        pessoa = await requisitar(
            'PEOPLE',
            'GET',
            `/pessoa/cpf/${cpf}`
        );

    } catch (erro) {

        if (erro.response?.status === 404) {
            return null;
        }

        throw erro;
    }

    if (
        conexao.obterModo() !== 'ONLINE' ||
        obterSessao() !== sessaoInicial
    ) {
        throw new Error('Consulta interrompida');
    }

    if (
        !pessoa?.id ||
        pessoa.cpf !== cpf ||
        typeof pessoa.nome !== 'string' ||
        !pessoa.data_nascimento
    ) {
        throw new Error('Resposta do servidor invalida');
    }

    return executarTransacao(() => {

        const existente = pessoas.buscarPorCPF(cpf);

        if (existente) {
            return existente;
        }

        return pessoas.criar({

            id: pessoa.id,

            cpf: pessoa.cpf,

            nome: pessoa.nome,

            data_nascimento: pessoa.data_nascimento,

            sexo: pessoa.sexo ?? null,

            telefone: pessoa.telefone ?? null,

            endereco: pessoa.endereco ?? null
        });
    });
}

module.exports = {
    buscarPessoaRemota
};
