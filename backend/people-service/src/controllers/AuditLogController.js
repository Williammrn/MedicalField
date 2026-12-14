const {
    AuditLogService,
    ClientAuditLogService
} = require('../services');

class AuditLogController {

    constructor(
        auditLogService = new AuditLogService(),
        clientAuditLogService =
            new ClientAuditLogService()
    ) {

        this.auditLogService = auditLogService;

        this.clientAuditLogService =
            clientAuditLogService;

        this.listar = this.listar.bind(this);
        this.listarCliente =
            this.listarCliente.bind(this);


        this.registrarCliente =
            this.registrarCliente.bind(this);
    }

    async listar(req, res) {

        const resultado =
            await this.auditLogService.listar(
                req.query
            );

        return res.status(200).json(resultado);
    }


    async listarCliente(req, res) {

        const resultado =
            await this.clientAuditLogService.listar(
                req.query
            );

        return res.status(200).json(resultado);
    }

    async registrarCliente(req, res) {

        const resultado =
            await this.clientAuditLogService.registrar(
                req.body,
                req.auth
            );

        return res.status(
            resultado.repetido ? 200 : 201
        ).json(resultado);
    }
}

module.exports = AuditLogController;
