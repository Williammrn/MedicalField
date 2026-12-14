const { randomUUID } = require('node:crypto');

const {
    obterBanco
} = require('../database/connection.cjs');

class ProntuarioRepository {

    buscarPorPessoa(pessoaId) {

        return obterBanco().prepare(`
            SELECT *
            FROM prontuarios
            WHERE pessoa_id = ?
        `).get(pessoaId) || null;
    }

    criar(pessoaId) {

        const id = randomUUID();

        obterBanco().prepare(`
            INSERT INTO prontuarios (
                id,
                pessoa_id,
                criado_em
            )
            VALUES (?, ?, ?)
        `).run(
            id,
            pessoaId,
            new Date().toISOString()
        );

        return this.buscarPorPessoa(pessoaId);
    }
}

module.exports = ProntuarioRepository;
