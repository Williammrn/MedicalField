const { Op } = require('sequelize');

const {
    EventoSincronizacao
} = require('../models');

class EventoSincronizacaoRepository {

    async buscarAposSequencia(
        cursor = '0',
        limit = 100,
        transaction
    ) {

        return EventoSincronizacao.findAll({
            where: {
                sequencia: {
                    [Op.gt]: cursor
                }
            },
            order: [
                ['sequencia', 'ASC']
            ],
            limit,
            transaction
        });
    }

    async buscarPorEntidade(
        entidade,
        entidadeId,
        {
            limit = 100,
            offset = 0,
            transaction
        } = {}
    ) {

        return EventoSincronizacao.findAll({
            where: {
                entidade,
                entidade_id: entidadeId
            },
            order: [
                ['sequencia', 'ASC']
            ],
            limit,
            offset,
            transaction
        });
    }

    async buscarUltimaSequencia(transaction) {

        const evento =
            await EventoSincronizacao.findOne({
                attributes: ['sequencia'],
                order: [
                    ['sequencia', 'DESC']
                ],
                transaction
            });

        return evento
            ? String(evento.sequencia)
            : '0';
    }

    async contarAposSequencia(
        cursor,
        transaction
    ) {

        return EventoSincronizacao.count({
            where: {
                sequencia: {
                    [Op.gt]: cursor
                }
            },
            transaction
        });
    }
}

module.exports = EventoSincronizacaoRepository;
