const { z } = require('zod');

const paginationSchema = z.object({

    page: z.coerce.number()
        .int()
        .min(1)
        .max(1000000)
        .default(1),

    limit: z.coerce.number()
        .int()
        .min(1)
        .max(100)
        .default(50)

});

function obterPaginacao(query) {

    const { page, limit } =
        paginationSchema.parse(query);

    return {
        page,
        limit,
        offset: (page - 1) * limit
    };
}

function montarRespostaPaginada(
    registros,
    total,
    page,
    limit
) {

    return {
        dados: registros,

        paginacao: {
            pagina: page,
            limite: limit,
            total_registros: total,
            total_paginas: Math.ceil(total / limit)
        }
    };
}

module.exports = {
    paginationSchema,
    obterPaginacao,
    montarRespostaPaginada
};
