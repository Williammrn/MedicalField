const { z } = require('zod');

const {
    uuidSchema,
    criarPessoaSchema,
    atualizarPessoaSchema
} = require('./pessoaValidator');

const camposOperacao = {

    chave_operacao: uuidSchema,

    entidade: z.literal('pessoa'),

    entidade_id: uuidSchema,

    data_hora: z.string().datetime({
        offset: true
    })
};

const inserirPessoaSchema = z.object({

    ...camposOperacao,

    operacao: z.literal('INSERT'),

    dados: criarPessoaSchema

}).strict();

const atualizarPessoaSyncSchema = z.object({

    ...camposOperacao,

    operacao: z.literal('UPDATE'),

    dados: atualizarPessoaSchema,

    versao_base: z.string().datetime({
        offset: true
    })

}).strict();

const operacaoSchema = z.discriminatedUnion(
    'operacao',
    [
        inserirPessoaSchema,
        atualizarPessoaSyncSchema
    ]
).superRefine((operacao, ctx) => {

    if (
        operacao.operacao === 'INSERT' &&
        operacao.dados.id &&
        operacao.dados.id !== operacao.entidade_id
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['dados', 'id'],
            message: 'UUID diferente da entidade'
        });
    }
});

const syncPushSchema = z.object({

    operacoes: z.array(operacaoSchema)
        .min(1)
        .max(100)

}).strict();

const cursorSchema = z.string()
    .regex(/^(0|[1-9]\d{0,18})$/)
    .refine(valor => {
        return /^(0|[1-9]\\d{0,18})$/.test(valor) &&
            BigInt(valor) <= 9223372036854775807n;
    }, {
        message: 'Cursor fora do limite permitido'
    });

const syncPullSchema = z.object({

    cursor: cursorSchema.default('0'),

    limit: z.coerce.number()
        .int()
        .min(1)
        .max(500)
        .default(100)

}).strict();

module.exports = {
    operacaoSchema,
    syncPushSchema,
    syncPullSchema
};
