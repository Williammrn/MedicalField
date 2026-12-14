const crypto = require('crypto');

function serializarEstavel(valor) {

    if (Array.isArray(valor)) {
        return '[' +
            valor.map(serializarEstavel).join(',') +
            ']';
    }

    if (valor !== null && typeof valor === 'object') {

        const chaves = Object.keys(valor).sort();

        return '{' + chaves.map(chave => {

            return JSON.stringify(chave) +
                ':' +
                serializarEstavel(valor[chave]);

        }).join(',') + '}';
    }

    return JSON.stringify(valor);
}

function gerarHash(valor) {

    const conteudo = serializarEstavel(valor);

    return crypto
        .createHash('sha256')
        .update(conteudo, 'utf8')
        .digest('hex');
}

module.exports = {
    serializarEstavel,
    gerarHash
};
