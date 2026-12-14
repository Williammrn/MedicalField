const { IdempotencyRequest } = require('../models');

const { sequelize } = require('../config/database');

class IdempotencyRepository {

    async buscarPorChave(chave, transaction) {

        return IdempotencyRequest.findByPk(chave, {
            transaction
        });
    }

    async buscarComBloqueio(chave, transaction) {

        if (!transaction) {
            throw new Error('Transacao obrigatoria');
        }

        return IdempotencyRequest.findByPk(chave, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });
    }

    async reservar(dados, transaction) {

        if (!transaction) {
            throw new Error('Transacao obrigatoria');
        }

        const [registros] = await sequelize.query(`
            INSERT INTO people.idempotency_requests (
                chave_operacao,
                profissional_id,
                dispositivo_id,
                hash_requisicao,
                status
            )
            VALUES (
                :chave,
                :profissional,
                :dispositivo,
                :hash,
                'PROCESSANDO'
            )
            ON CONFLICT (chave_operacao)
            DO NOTHING
            RETURNING chave_operacao
        `, {
            replacements: {
                chave: dados.chave_operacao,
                profissional: dados.profissional_id,
                dispositivo: dados.dispositivo_id,
                hash: dados.hash_requisicao
            },
            transaction
        });

        return registros.length > 0;
    }

    async concluir(
        chave,
        resposta,
        statusHttp,
        transaction
    ) {

        if (!transaction) {
            throw new Error('Transacao obrigatoria');
        }

        const [quantidade] =
            await IdempotencyRequest.update({
                status: 'CONCLUIDO',
                resposta,
                status_http: statusHttp
            }, {
                where: {
                    chave_operacao: chave,
                    status: 'PROCESSANDO'
                },
                transaction
            });

        return quantidade === 1;
    }

    async registrarErro(
        chave,
        resposta,
        statusHttp,
        transaction
    ) {

        if (!transaction) {
            throw new Error('Transacao obrigatoria');
        }

        const [quantidade] =
            await IdempotencyRequest.update({
                status: 'ERRO',
                resposta,
                status_http: statusHttp
            }, {
                where: {
                    chave_operacao: chave,
                    status: 'PROCESSANDO'
                },
                transaction
            });

        return quantidade === 1;
    }
}

module.exports = IdempotencyRepository;
