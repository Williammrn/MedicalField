const {
    obterBanco
} = require('../database/connection.cjs');

class AtendimentoRepository {

    criar(dados) {

        const campos = [
            'id',
            'prontuario_id',
            'profissional_id',
            'dispositivo_id',
            'data_hora_inicio',
            'equipe',
            'local_ocorrencia',
            'pressao_sistolica',
            'pressao_diastolica',
            'frequencia_cardiaca',
            'frequencia_respiratoria',
            'saturacao',
            'temperatura',
            'glasgow_ocular',
            'glasgow_verbal',
            'glasgow_motor',
            'protocolo_triagem',
            'classificacao_triagem',
            'observacoes',
            'destino_paciente',
            'hospital_destino',
            'status',
            'versao',
            'criado_em',
            'atualizado_em'
        ];

        const valores = campos.map(
            campo => dados[campo] ?? null
        );

        obterBanco().prepare(`
            INSERT INTO atendimentos (
                ${campos.join(', ')}
            )
            VALUES (
                ${campos.map(() => '?').join(', ')}
            )
        `).run(...valores);

        return this.buscarPorId(dados.id);
    }

    buscarPorId(id) {

        return obterBanco().prepare(`
            SELECT *
            FROM atendimentos
            WHERE id = ?
        `).get(id) || null;
    }

    listarPorProntuario(prontuarioId, profissionalId) {

        return obterBanco().prepare(`
            SELECT *
            FROM atendimentos
            WHERE prontuario_id = ?
              AND profissional_id = ?
            ORDER BY data_hora_inicio DESC
        `).all(prontuarioId, profissionalId);
    }

    listarPorProfissional(profissionalId) {

        return obterBanco().prepare(`
            SELECT
                a.*,
                p.nome AS paciente_nome,
                p.cpf AS paciente_cpf
            FROM atendimentos a
            INNER JOIN prontuarios pr
                ON pr.id = a.prontuario_id
            INNER JOIN pessoas p
                ON p.id = pr.pessoa_id
            WHERE a.profissional_id = ?
            ORDER BY a.data_hora_inicio DESC
        `).all(profissionalId);
    }
}

module.exports = AtendimentoRepository;
