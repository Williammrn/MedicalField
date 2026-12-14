const { ZodError } = require('zod');

const {
    UniqueConstraintError,
    ValidationError,
    ForeignKeyConstraintError,
    ConnectionError
} = require('sequelize');

const AppError = require('../utils/AppError');

function errorMiddleware(err, req, res, next) {

    if (res.headersSent) {
        return next(err);
    }

    let status = 500;
    let codigo = 'INTERNAL_ERROR';
    let mensagem = 'Erro interno do servidor';
    let detalhes = null;

    if (err instanceof AppError) {

        status = err.statusCode;
        codigo = err.codigo;
        mensagem = err.message;
        detalhes = err.detalhes;

    } else if (err instanceof ZodError) {

        status = 400;
        codigo = 'VALIDATION_ERROR';
        mensagem = 'Dados invalidos';

        detalhes = err.issues.map(issue => ({
            campo: issue.path.join('.'),
            codigo: issue.code
        }));

    } else if (
        err instanceof UniqueConstraintError
    ) {

        status = 409;
        codigo = 'DUPLICATE_RECORD';
        mensagem = 'Registro ja existente';

    } else if (
        err instanceof ForeignKeyConstraintError
    ) {

        status = 409;
        codigo = 'REFERENCE_CONFLICT';
        mensagem = 'Conflito de referencia';

    } else if (
        err instanceof ValidationError
    ) {

        status = 400;
        codigo = 'DATABASE_VALIDATION_ERROR';
        mensagem = 'Dados invalidos';

    } else if (
        err instanceof ConnectionError
    ) {

        status = 503;
        codigo = 'DATABASE_UNAVAILABLE';
        mensagem = 'Banco de dados indisponivel';

    } else if (
        err.type === 'entity.parse.failed'
    ) {

        status = 400;
        codigo = 'INVALID_JSON';
        mensagem = 'JSON invalido';

    } else if (
        err.type === 'entity.too.large'
    ) {

        status = 413;
        codigo = 'PAYLOAD_TOO_LARGE';
        mensagem = 'Requisicao muito grande';
    }

    if (status === 401) {

        res.set(
            'WWW-Authenticate',
            'Bearer'
        );
    }

    if (status >= 500) {

        console.error(
            '[ERROR]',
            err.name,
            codigo
        );
    }

    return res.status(status).json({

        timestamp: new Date().toISOString(),

        status,

        codigo,

        mensagem,

        detalhes
    });
}

module.exports = errorMiddleware;
