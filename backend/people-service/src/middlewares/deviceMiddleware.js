const AppError = require('../utils/AppError');

function deviceMiddleware(req, res, next) {

    if (!req.auth) {

        return next(new AppError(
            'Autenticacao obrigatoria',
            401,
            'AUTH_REQUIRED'
        ));
    }

    if (!req.auth.dispositivo_id) {

        return next(new AppError(
            'Dispositivo autenticado obrigatorio',
            403,
            'DEVICE_REQUIRED'
        ));
    }

    const deviceHeader = req.get('X-Device-ID');

    if (
        deviceHeader &&
        deviceHeader.toLowerCase() !==
            req.auth.dispositivo_id.toLowerCase()
    ) {

        return next(new AppError(
            'Dispositivo diferente do token',
            403,
            'DEVICE_MISMATCH'
        ));
    }

    return next();
}

module.exports = deviceMiddleware;
