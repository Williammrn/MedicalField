
const AuditRepository = require('./audit.cjs');

const conexao = require('../services/conexao.cjs');

const auditoria = new AuditRepository();

const { randomUUID } = require('node:crypto');

const {
    obterBanco
} = require('../database/connection.cjs');

class OutboxRepository {

    adicionar(dados) {

        const id = randomUUID();

        obterBanco().prepare(`
            INSERT INTO outbox (
                id,
                servico,
                entidade,
                entidade_id,
                profissional_id,
                dispositivo_id,
                operacao,
                payload,
                status,
                prioridade,
                tentativas,
                criado_em
            )
            VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?,
                'PENDING', ?, 0, ?
            )
        `).run(
            id,
            dados.servico,
            dados.entidade,
            dados.entidade_id,
            dados.profissional_id,
            dados.dispositivo_id,
            dados.operacao,
            JSON.stringify(dados.payload),
            dados.prioridade,
            new Date().toISOString()
        );

        auditoria.registrar({

            profissional_id: dados.profissional_id,

            dispositivo_id: dados.dispositivo_id,

            operacao: dados.operacao,

            entidade: dados.entidade,

            entidade_id: dados.entidade_id,

            resultado: 'SUCCESS',

            modo_conexao: conexao.obterModo()
        });

        return id;
    }

    listarPendentes() {

        return obterBanco().prepare(`
            SELECT *
            FROM outbox
            WHERE status = 'PENDING'
            ORDER BY prioridade, criado_em
        `).all();
    }

    contarPendentes() {

        return obterBanco().prepare(`
            SELECT COUNT(*) AS total
            FROM outbox
            WHERE status = 'PENDING'
        `).get().total;
    }
}

module.exports = OutboxRepository;
