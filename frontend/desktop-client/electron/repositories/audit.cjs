const { randomUUID } = require('node:crypto');

const {
    obterBanco
} = require('../database/connection.cjs');

class AuditRepository {

    registrar(dados) {

        const id = randomUUID();

        obterBanco().prepare(`
            INSERT INTO local_audit_logs (
                id,
                profissional_id,
                dispositivo_id,
                operacao,
                entidade,
                entidade_id,
                resultado,
                data_hora,
                modo_conexao,
                status,
                tentativas
            )
            VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?, ?,
                'PENDING', 0
            )
        `).run(

            id,

            dados.profissional_id,

            dados.dispositivo_id,

            dados.operacao,

            dados.entidade,

            dados.entidade_id ?? null,

            dados.resultado,

            new Date().toISOString(),

            dados.modo_conexao
        );

        return id;
    }

    listarPendentes(profissionalId, dispositivoId) {

        return obterBanco().prepare(`
            SELECT *
            FROM local_audit_logs
            WHERE profissional_id = ?
              AND dispositivo_id = ?
              AND status = 'PENDING'
            ORDER BY data_hora
            LIMIT 100
        `).all(
            profissionalId,
            dispositivoId
        );
    }

    marcarSincronizado(id) {

        obterBanco().prepare(`
            UPDATE local_audit_logs
            SET
                status = 'SYNCED',
                sincronizado_em = ?,
                ultimo_erro = NULL
            WHERE id = ?
        `).run(
            new Date().toISOString(),
            id
        );
    }
}

module.exports = AuditRepository;
