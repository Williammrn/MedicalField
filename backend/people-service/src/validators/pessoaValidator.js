const { z } = require('zod');

const {
    normalizarCpf,
    validarCpf
} = require('../utils/cpf');

const { paginationSchema } =
    require('../utils/pagination');

const uuidSchema = z.string().uuid();

const cpfSchema = z.string()
    .trim()
    .regex(
        /^(\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/,
        'Formato de CPF invalido'
    )
    .transform(normalizarCpf)
    .refine(validarCpf, {
        message: 'CPF invalido'
    });

const dataNascimentoSchema = z.string()
    .date()
    .refine(data => {
        const hoje = new Date()
            .toISOString()
            .slice(0, 10);

        return data <= hoje;
    }, {
        message: 'Data de nascimento futura'
    });

const camposPessoa = {

    nome: z.string()
        .trim()
        .min(2)
        .max(150),

    data_nascimento: dataNascimentoSchema
        .nullable()
        .optional(),

    sexo: z.string()
        .trim()
        .min(1)
        .max(30)
        .nullable()
        .optional(),

    telefone: z.string()
        .trim()
        .min(1)
        .max(20)
        .nullable()
        .optional(),

    endereco: z.string()
        .trim()
        .min(1)
        .max(500)
        .nullable()
        .optional()
};

const criarPessoaSchema = z.object({

    id: uuidSchema.optional(),

    cpf: cpfSchema,

    ...camposPessoa

}).strict();

const atualizarPessoaSchema = z.object({

    ...camposPessoa

}).partial()
    .strict()
    .refine(dados => Object.keys(dados).length > 0, {
        message: 'Informe pelo menos um campo'
    });

const pessoaIdSchema = z.object({
    id: uuidSchema
}).strict();

const pessoaCpfSchema = z.object({
    cpf: cpfSchema
}).strict();

const listarPessoasSchema = paginationSchema.extend({

    nome: z.string()
        .trim()
        .min(1)
        .max(150)
        .optional()

}).strict();

module.exports = {
    uuidSchema,
    cpfSchema,
    criarPessoaSchema,
    atualizarPessoaSchema,
    pessoaIdSchema,
    pessoaCpfSchema,
    listarPessoasSchema
};
