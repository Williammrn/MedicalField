const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Pessoa = sequelize.define('Pessoa', {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4
    },

    cpf: {
        type: DataTypes.STRING(11),
        allowNull: false,
        unique: true,
        validate: {
            is: /^[0-9]{11}$/
        }
    },

    nome: {
        type: DataTypes.STRING(150),
        allowNull: false
    },

    data_nascimento: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    sexo: {
        type: DataTypes.STRING(30),
        allowNull: true
    },

    telefone: {
        type: DataTypes.STRING(20),
        allowNull: true
    },

    endereco: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    criado_em: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },

    atualizado_em: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }

}, {
    tableName: 'pessoas',
    schema: 'people',
    timestamps: false
});

module.exports = Pessoa;
