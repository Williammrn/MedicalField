const {
    obterBanco
} = require('../database/connection.cjs');

class PessoaRepository {

    buscarPorCPF(cpf) {

        return obterBanco().prepare(`
            SELECT *
            FROM pessoas
            WHERE cpf = ?
        `).get(cpf) || null;
    }

    buscarPorId(id) {

        return obterBanco().prepare(`
            SELECT *
            FROM pessoas
            WHERE id = ?
        `).get(id) || null;
    }

    criar(pessoa) {

        const agora = new Date().toISOString();

        obterBanco().prepare(`
            INSERT INTO pessoas (
                id,
                cpf,
                nome,
                data_nascimento,
                sexo,
                telefone,
                endereco,
                criado_em,
                atualizado_em
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            pessoa.id,
            pessoa.cpf,
            pessoa.nome,
            pessoa.data_nascimento,
            pessoa.sexo,
            pessoa.telefone,
            pessoa.endereco,
            agora,
            agora
        );

        return this.buscarPorId(pessoa.id);
    }
}

module.exports = PessoaRepository;
