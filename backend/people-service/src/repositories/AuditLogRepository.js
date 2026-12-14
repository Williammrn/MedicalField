const { Op } = require('sequelize');
const { AuditLog } = require('../models');

class AuditLogRepository {

    async criar(dados, transaction) {

        return AuditLog.create(dados, {
            transaction
        });
    }

    async listarFiltrados({
        profissional_id,
        metodo_http,
        status_http,
        inicio,
        fim,
        limit = 50,
        offset = 0,
        transaction
    } = {}) {

        const where = {};

        if (profissional_id) {
            where.profissional_id = profissional_id;
        }

        if (metodo_http) {
            where.metodo_http = metodo_http;
        }

        if (status_http !== undefined) {
            where.status_http = status_http;
        }

        if (inicio || fim) {

            where.data_hora = {};

            if (inicio) {
                where.data_hora[Op.gte] = inicio;
            }

            if (fim) {
                where.data_hora[Op.lte] = fim;
            }
        }

        return AuditLog.findAndCountAll({
            where,
            limit,
            offset,
            order: [
                ['data_hora', 'DESC'],
                ['id', 'DESC']
            ],
            transaction
        });
    }

    async listarTodos(opcoes = {}) {
        return this.listarFiltrados(opcoes);
    }

    async buscarPorId(id, transaction) {

        return AuditLog.findByPk(id, {
            transaction
        });
    }

    async buscarPorProfissional(id, opcoes = {}) {

        return this.listarFiltrados({
            ...opcoes,
            profissional_id: id
        });
    }

    async buscarPorPeriodo(inicio, fim, opcoes = {}) {

        return this.listarFiltrados({
            ...opcoes,
            inicio,
            fim
        });
    }

    async buscarPorStatus(status, opcoes = {}) {

        return this.listarFiltrados({
            ...opcoes,
            status_http: status
        });
    }
}

module.exports = AuditLogRepository;
