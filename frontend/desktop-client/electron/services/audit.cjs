const AuditRepository = require(
    '../repositories/audit.cjs'
);

const {
    obterIdentidade
} = require('./identidade.cjs');

const conexao = require('./conexao.cjs');

const repository = new AuditRepository();

function registrar(
    operacao,
    entidade,
    entidadeId,
    resultado = 'SUCCESS'
) {

    const identidade = obterIdentidade();

    return repository.registrar({

        ...identidade,

        operacao,

        entidade,

        entidade_id: entidadeId,

        resultado,

        modo_conexao: conexao.obterModo()
    });
}

module.exports = {
    registrar
};
