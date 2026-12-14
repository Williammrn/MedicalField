const {
    obterBanco
} = require('../database/connection.cjs');

class ProcedimentoRepository {

    registrar(dados) {

        obterBanco().prepare(`
            INSERT INTO procedimentos (
                id,
                atendimento_id,
                descricao,
                data_hora,
                observacoes
            )
            VALUES (?, ?, ?, ?, ?)
        `).run(
            dados.id,
            dados.atendimento_id,
            dados.descricao,
            dados.data_hora,
            dados.observacoes
        );

        return dados;
    }

    listarPorAtendimento(id) {

        return obterBanco().prepare(`
            SELECT *
            FROM procedimentos
            WHERE atendimento_id = ?
            ORDER BY data_hora
        `).all(id);
    }
}

module.exports = ProcedimentoRepository;
