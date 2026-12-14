const {
    ClientAuditLogRepository
} = require('../repositories');

const {
    sequelize
} = require('../config/database');

const {
    logClienteSchema
} = require('../validators/auditLogValidator');

const {
    gerarHash
} = require('../utils/hash');

const AppError = require('../utils/AppError');

class ClientAuditLogService {

    constructor(
        repository = new ClientAuditLogRepository()
    ) {
        this.repository = repository;
    }


    async listar(query) {

        const { z } = require('zod');

        const schema = z.object({

            page: z.coerce.number()
                .int()
                .min(1)
                .max(1000000)
                .default(1),

            limit: z.coerce.number()
                .int()
                .min(1)
                .max(100)
                .default(20)

        }).strict();

        const { page, limit } = schema.parse(query);

        const resultado =
            await this.repository.listar(page, limit);

        return {

            dados: resultado.rows,

            paginacao: {

                pagina: page,

                limite: limit,

                total_registros: resultado.count,

                total_paginas: Math.max(
                    1,
                    Math.ceil(resultado.count / limit)
                )
            }
        };
    }

    async registrar(body, identidade) {

        if (
            !identidade?.profissional_id ||
            !identidade?.dispositivo_id
        ) {
            throw new AppError(
                'Dispositivo autenticado obrigatorio',
                403,
                'DEVICE_REQUIRED'
            );
        }

        const log = logClienteSchema.parse(body);

        const dados = {
            ...log,

            entidade_id: log.entidade_id || null,

            profissional_id:
                identidade.profissional_id,

            dispositivo_id:
                identidade.dispositivo_id
        };

        dados.hash_requisicao = gerarHash(dados);

        return sequelize.transaction(
            async transaction => {

                const criado =
                    await this.repository.inserirSeAusente(
                        dados,
                        transaction
                    );

                if (!criado) {

                    const existente =
                        await this.repository.buscarPorId(
                            dados.id,
                            transaction
                        );

                    if (
                        !existente ||
                        existente.profissional_id !==
                            dados.profissional_id ||
                        existente.dispositivo_id !==
                            dados.dispositivo_id
                    ) {
                        throw new AppError(
                            'Registro nao autorizado',
                            403,
                            'LOG_FORBIDDEN'
                        );
                    }

                    if (
                        existente.hash_requisicao !==
                            dados.hash_requisicao
                    ) {
                        throw new AppError(
                            'UUID reutilizado com dados diferentes',
                            409,
                            'LOG_CONFLICT'
                        );
                    }
                }

                return {
                    id: dados.id,
                    status: criado
                        ? 'REGISTRADO'
                        : 'JA_REGISTRADO',
                    repetido: !criado
                };
            }
        );
    }
}

module.exports = ClientAuditLogService;
