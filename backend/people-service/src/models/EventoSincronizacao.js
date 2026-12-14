const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const EventoSincronizacao = sequelize.define(
    'EventoSincronizacao',
    {
        sequencia: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true
        },

        entidade: {
            type: DataTypes.STRING(50),
            allowNull: false
        },

        entidade_id: {
            type: DataTypes.UUID,
            allowNull: false
        },

        operacao: {
            type: DataTypes.STRING(10),
            allowNull: false,
            validate: {
                isIn: [[
                    'INSERT',
                    'UPDATE',
                    'DELETE'
                ]]
            }
        },

        dados: {
            type: DataTypes.JSONB,
            allowNull: true
        },

        criado_em: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        }

    }, {
        tableName: 'eventos_sincronizacao',
        schema: 'people',
        timestamps: false
    }
);

module.exports = EventoSincronizacao;
