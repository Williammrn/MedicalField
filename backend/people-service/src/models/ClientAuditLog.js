const { DataTypes } = require('sequelize');

const {
    sequelize
} = require('../config/database');

const ClientAuditLog = sequelize.define(
    'ClientAuditLog',
    {
        id: {
            type: DataTypes.UUID,
            primaryKey: true
        },

        profissional_id: {
            type: DataTypes.UUID,
            allowNull: false
        },

        dispositivo_id: {
            type: DataTypes.UUID,
            allowNull: false
        },

        operacao: {
            type: DataTypes.STRING(20),
            allowNull: false
        },

        entidade: {
            type: DataTypes.STRING(50),
            allowNull: false
        },

        entidade_id: {
            type: DataTypes.UUID,
            allowNull: true
        },

        resultado: {
            type: DataTypes.STRING(20),
            allowNull: false
        },

        modo: {
            type: DataTypes.STRING(10),
            allowNull: false
        },

        data_hora: {
            type: DataTypes.DATE,
            allowNull: false
        },

        recebido_em: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },

        hash_requisicao: {
            type: DataTypes.STRING(64),
            allowNull: false
        }

    }, {
        tableName: 'client_audit_logs',
        schema: 'people',
        timestamps: false
    }
);

module.exports = ClientAuditLog;
