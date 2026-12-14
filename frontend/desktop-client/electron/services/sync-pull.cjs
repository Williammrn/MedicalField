const {
    executarTransacao
} = require('../database/transaction.cjs');

const {
    requisitar
} = require('./api.cjs');

const {
    obterSessao
} = require('./auth.cjs');

const conexao = require('./conexao.cjs');

async function baixarMedicamentos() {

    const sessaoInicial = obterSessao();

    let pagina = 1;
    let total = 0;

    while (true) {

        const resposta = await requisitar(

            'MEDICAL',

            'GET',

            `/medicamento?page=${pagina}&limit=100`
        );

        if (
            conexao.obterModo() !== 'ONLINE' ||
            obterSessao() !== sessaoInicial
        ) {
            throw new Error('Sincronizacao interrompida');
        }

        const medicamentos = resposta.dados;

        if (!Array.isArray(medicamentos)) {
            throw new Error('Catalogo invalido');
        }

        executarTransacao(db => {

            const comando = db.prepare(`
                INSERT INTO medicamentos (
                    id,
                    nome,
                    descricao,
                    ativo,
                    criado_em,
                    atualizado_em
                )
                VALUES (?, ?, ?, ?, ?, ?)

                ON CONFLICT(id) DO UPDATE SET
                    nome = excluded.nome,
                    descricao = excluded.descricao,
                    ativo = excluded.ativo,
                    atualizado_em =
                        excluded.atualizado_em
            `);

            for (const medicamento of medicamentos) {

                comando.run(

                    medicamento.id,

                    medicamento.nome,

                    medicamento.descricao ?? null,

                    medicamento.ativo ? 1 : 0,

                    medicamento.criado_em,

                    medicamento.atualizado_em
                );

                total++;
            }
        });

        const totalPaginas =
            resposta.paginacao?.total_paginas;

        if (
            !Number.isInteger(totalPaginas) ||
            totalPaginas < 0
        ) {
            throw new Error('Paginacao invalida');
        }

        if (pagina >= totalPaginas) {
            break;
        }

        pagina++;
    }

    return total;
}

module.exports = {
    baixarMedicamentos
};
