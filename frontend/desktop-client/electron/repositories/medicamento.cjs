const {
    obterBanco
} = require('../database/connection.cjs');

class MedicamentoRepository {

    listarAtivos() {

        return obterBanco().prepare(`
            SELECT *
            FROM medicamentos
            WHERE ativo = 1
            ORDER BY nome
        `).all();
    }

    buscarPorId(id) {

        return obterBanco().prepare(`
            SELECT *
            FROM medicamentos
            WHERE id = ?
        `).get(id) || null;
    }

    registrar(dados) {

        obterBanco().prepare(`
            INSERT INTO medicamentos_administrados (
                id,
                atendimento_id,
                medicamento_id,
                dose,
                unidade,
                via_administracao,
                data_hora,
                observacoes
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            dados.id,
            dados.atendimento_id,
            dados.medicamento_id,
            dados.dose,
            dados.unidade,
            dados.via_administracao,
            dados.data_hora,
            dados.observacoes
        );

        return dados;
    }

    listarPorAtendimento(id) {

        return obterBanco().prepare(`
            SELECT
                ma.*,
                m.nome AS medicamento_nome
            FROM medicamentos_administrados ma
            INNER JOIN medicamentos m
                ON m.id = ma.medicamento_id
            WHERE ma.atendimento_id = ?
            ORDER BY ma.data_hora
        `).all(id);
    }
}

module.exports = MedicamentoRepository;
