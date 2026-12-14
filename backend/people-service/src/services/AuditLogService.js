const { isIP } = require('net');

const {
    AuditLogRepository
} = require('../repositories');

const {
    listarLogsSchema
} = require('../validators/auditLogValidator');

const {
    obterPaginacao,
    montarRespostaPaginada
} = require('../utils/pagination');

class AuditLogService {

    constructor(
        auditLogRepository = new AuditLogRepository()
    ) {
        this.auditLogRepository = auditLogRepository;
    }

    async registrar(dados) {

        const ip = dados.ip;

        if (!ip || !isIP(ip)) {
            throw new Error('Endereco IP invalido');
        }

        return this.auditLogRepository.criar({

            data_hora: dados.data_hora || new Date(),

            ip,

            profissional_id:
                dados.profissional_id || null,

            metodo_http: dados.metodo_http,

            rota: dados.rota,

            status_http: dados.status_http,

            tempo_processamento_ms:
                Math.max(
                    0,
                    Math.round(
                        dados.tempo_processamento_ms
                    )
                )
        });
    }

    async listar(query = {}) {

        const filtros =
            listarLogsSchema.parse(query);

        const { page, limit, offset } =
            obterPaginacao(filtros);

        const resultado =
            await this.auditLogRepository.listarFiltrados({
                ...filtros,
                limit,
                offset
            });

        return montarRespostaPaginada(
            resultado.rows,
            resultado.count,
            page,
            limit
        );
    }
}

module.exports = AuditLogService;
