const {
    AuditLogService
} = require('../services');

const auditLogService = new AuditLogService();

function identificarRota(req) {

    if (
        req.route &&
        typeof req.route.path === 'string'
    ) {

        return `${req.baseUrl || ''}${req.route.path}`;
    }

    return '[ROTA_NAO_IDENTIFICADA]';
}

function auditMiddleware(req, res, next) {

    const inicio = process.hrtime.bigint();
    const dataHora = new Date();

    let registrado = false;

    function registrar(statusHttp) {

        if (registrado) return;

        registrado = true;

        const fim = process.hrtime.bigint();

        const tempoMs =
            Number(fim - inicio) / 1000000;

        const dados = {

            data_hora: dataHora,

            ip: req.ip ||
                req.socket.remoteAddress,

            profissional_id:
                req.auth?.profissional_id || null,

            metodo_http: req.method,

            rota: identificarRota(req),

            status_http: statusHttp,

            tempo_processamento_ms: tempoMs
        };

        auditLogService.registrar(dados)
            .catch(error => {

                console.error(
                    '[AUDIT] Falha ao registrar requisicao:',
                    error.name
                );
            });
    }

    res.once('finish', () => {
        registrar(res.statusCode);
    });

    res.once('close', () => {

        if (!res.writableFinished) {
            registrar(499);
        }
    });

    return next();
}

module.exports = auditMiddleware;
