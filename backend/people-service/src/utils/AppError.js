class AppError extends Error {

    constructor(
        mensagem,
        statusCode = 500,
        codigo = 'INTERNAL_ERROR',
        detalhes = null
    ) {

        super(mensagem);

        this.name = 'AppError';
        this.statusCode = statusCode;
        this.codigo = codigo;
        this.detalhes = detalhes;

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
