const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AuditLog = sequelize.define('AuditLog', {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4
    },

    data_hora: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },

    ip: {
        type: DataTypes.INET,
        allowNull: false
    },

    profissional_id: {
        type: DataTypes.UUID,
        allowNull: true
    },

    metodo_http: {
        type: DataTypes.STRING(10),
        allowNull: false
    },

    rota: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    status_http: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 100,
            max: 599
        }
    },

    tempo_processamento_ms: {
        type: DataTypes.BIGINT,
        allowNull: false,
        validate: {
            min: 0
        }
    }

}, {
    tableName: 'audit_logs',
    schema: 'people',
    timestamps: false
});

module.exports = AuditLog;
