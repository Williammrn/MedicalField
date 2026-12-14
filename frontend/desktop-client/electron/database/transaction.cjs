const {
    obterBanco
} = require('./connection.cjs');

function executarTransacao(operacao) {

    const db = obterBanco();

    db.exec('BEGIN IMMEDIATE');

    try {

        const resultado = operacao(db);

        db.exec('COMMIT');

        return resultado;

    } catch (erro) {

        db.exec('ROLLBACK');

        throw erro;
    }
}

module.exports = {
    executarTransacao
};
