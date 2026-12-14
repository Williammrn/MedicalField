const { z } = require('zod');

const { paginationSchema } =
    require('../utils/pagination');

const listarLogsSchema = paginationSchema.extend({

    profissional_id: z.string()
        .uuid()
        .optional(),

    metodo_http: z.enum([
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS',
        'HEAD'
    ]).optional(),

    status_http: z.coerce.number()
        .int()
        .min(100)
        .max(599)
        .optional(),

    inicio: z.string()
        .datetime({ offset: true })
        .optional(),

    fim: z.string()
        .datetime({ offset: true })
        .optional()

}).strict().superRefine((dados, ctx) => {

    if (
        dados.inicio &&
        dados.fim &&
        new Date(dados.inicio) > new Date(dados.fim)
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['fim'],
            message: 'Periodo de consulta invalido'
        });
    }
});

const logClienteSchema = z.object({

    id: z.string().uuid(),

    operacao: z.enum([
        'INSERT',
        'UPDATE',
        'CONSULTA'
    ]),

    entidade: z.literal('pessoa'),

    entidade_id: z.string()
        .uuid()
        .nullable()
        .optional(),

    resultado: z.enum([
        'SUCESSO',
        'ERRO',
        'CONFLITO'
    ]),

    modo: z.enum([
        'ONLINE',
        'OFFLINE'
    ]),

    data_hora: z.string().datetime({
        offset: true
    })

}).strict();

module.exports = {
    listarLogsSchema,
    logClienteSchema
};
