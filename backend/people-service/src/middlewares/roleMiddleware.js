const AppError = require('../utils/AppError');

function roleMiddleware(...perfisPermitidos) {

    return (req, res, next) => {

        if (!req.auth) {

            return next(new AppError(
                'Autenticacao obrigatoria',
                401,
                'AUTH_REQUIRED'
            ));
        }

        if (
            !perfisPermitidos.includes(
                req.auth.perfil
            )
        ) {

            return next(new AppError(
                'Permissao insuficiente',
                403,
                'ACCESS_DENIED'
            ));
        }

        return next();
    };
}

module.exports = roleMiddleware;
