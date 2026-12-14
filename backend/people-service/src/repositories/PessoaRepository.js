const { Op } = require('sequelize');
const { Pessoa } = require('../models');

class PessoaRepository {

    async listarTodos({
        limit = 50,
        offset = 0,
        transaction
    } = {}) {

        return Pessoa.findAndCountAll({
            limit,
            offset,
            order: [
                ['nome', 'ASC'],
                ['id', 'ASC']
            ],
            transaction
        });
    }

    async buscarPorId(id, transaction) {
        return Pessoa.findByPk(id, {
            transaction
        });
    }

    async buscarPorCpf(cpf, transaction) {
        return Pessoa.findOne({
            where: { cpf },
            transaction
        });
    }

    async buscarPorNome(nome, {
        limit = 50,
        offset = 0,
        transaction
    } = {}) {

        return Pessoa.findAndCountAll({
            where: {
                nome: {
                    [Op.iLike]: `%${nome}%`
                }
            },
            limit,
            offset,
            order: [
                ['nome', 'ASC'],
                ['id', 'ASC']
            ],
            transaction
        });
    }

    async criar(dados, transaction) {
        return Pessoa.create(dados, {
            transaction
        });
    }

    async atualizar(id, dados, transaction) {

        const [quantidade, registros] =
            await Pessoa.update(dados, {
                where: { id },
                returning: true,
                transaction
            });

        if (quantidade === 0) {
            return null;
        }

        return registros[0];
    }

    async existePorCpf(cpf, transaction) {

        const quantidade = await Pessoa.count({
            where: { cpf },
            transaction
        });

        return quantidade > 0;
    }

    async contar(transaction) {
        return Pessoa.count({
            transaction
        });
    }
}

module.exports = PessoaRepository;

PessoaRepository.prototype.criarOuRecuperar =
    async function (dados, transaction) {

        if (!transaction) {
            throw new Error('Transacao obrigatoria');
        }

        const [pessoa, criada] =
            await Pessoa.findOrCreate({
                where: {
                    cpf: dados.cpf
                },
                defaults: dados,
                transaction
            });

        return {
            pessoa,
            criada
        };
    };

PessoaRepository.prototype.atualizarComVersao =
    async function (
        id,
        dados,
        versaoBase,
        transaction
    ) {

        if (!transaction) {
            throw new Error('Transacao obrigatoria');
        }

        const {
            sequelize
        } = require('../config/database');

        const [registros] = await sequelize.query(`
            SELECT
                id,
                atualizado_em =
                    CAST(:versao AS timestamptz)
                    AS versao_compativel
            FROM people.pessoas
            WHERE id = :id
            FOR UPDATE
        `, {
            replacements: {
                id,
                versao: versaoBase
            },
            transaction
        });

        if (registros.length === 0) {
            return {
                status: 'NAO_ENCONTRADO'
            };
        }

        if (!registros[0].versao_compativel) {
            return {
                status: 'CONFLITO'
            };
        }

        const pessoa = await this.atualizar(
            id,
            dados,
            transaction
        );

        return {
            status: 'ATUALIZADO',
            pessoa
        };
    };

PessoaRepository.prototype.buscarVersao =
    async function (id, transaction) {

        const {
            sequelize
        } = require('../config/database');

        const [registros] = await sequelize.query(`
            SELECT to_char(
                atualizado_em AT TIME ZONE 'UTC',
                'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'
            ) AS versao
            FROM people.pessoas
            WHERE id = :id
        `, {
            replacements: { id },
            transaction
        });

        return registros[0]?.versao || null;
    };
