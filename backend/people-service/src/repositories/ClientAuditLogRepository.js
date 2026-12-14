const {
    ClientAuditLog
} = require('../models');

const {
    sequelize
} = require('../config/database');

class ClientAuditLogRepository {


    async listar(page, limit) {

        return ClientAuditLog.findAndCountAll({

            attributes: {
                exclude: ['hash_requisicao']
            },

            order: [
                ['data_hora', 'DESC'],
                ['id', 'DESC']
            ],

            limit,

            offset: (page - 1) * limit
        });
    }

    async buscarPorId(id, transaction) {

        return ClientAuditLog.findByPk(id, {
            transaction
        });
    }

    async inserirSeAusente(dados, transaction) {

        const [registros] = await sequelize.query(`
            INSERT INTO people.client_audit_logs (
                id,
                profissional_id,
                dispositivo_id,
                operacao,
                entidade,
                entidade_id,
                resultado,
                modo,
                data_hora,
                hash_requisicao
            )
            VALUES (
                :id,
                :profissional_id,
                :dispositivo_id,
                :operacao,
                :entidade,
                :entidade_id,
                :resultado,
                :modo,
                :data_hora,
                :hash_requisicao
            )
            ON CONFLICT (id)
            DO NOTHING
            RETURNING id
        `, {
            replacements: dados,
            transaction
        });

        return registros.length > 0;
    }
}

module.exports = ClientAuditLogRepository;
