const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const IdempotencyRequest = sequelize.define(
    'IdempotencyRequest',
    {
        chave_operacao: {
            type: DataTypes.UUID,
            primaryKey: true,
            allowNull: false
        },

        profissional_id: {
            type: DataTypes.UUID,
            allowNull: false
        },

        dispositivo_id: {
            type: DataTypes.UUID,
            allowNull: false
        },

        hash_requisicao: {
            type: DataTypes.STRING(64),
            allowNull: false
        },

        status: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: 'PROCESSANDO',
            validate: {
                isIn: [[
                    'PROCESSANDO',
                    'CONCLUIDO',
                    'ERRO'
                ]]
            }
        },

        resposta: {
            type: DataTypes.JSONB,
            allowNull: true
        },

        status_http: {
            type: DataTypes.INTEGER,
            allowNull: true
        },

        criado_em: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        }

    }, {
        tableName: 'idempotency_requests',
        schema: 'people',
        timestamps: false
    }
);

module.exports = IdempotencyRequest;
