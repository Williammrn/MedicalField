let modo = 'ONLINE';

function obterModo() {

    return modo;
}

function alterarModo(novoModo) {

    if (!['ONLINE', 'OFFLINE'].includes(novoModo)) {

        throw new Error('Modo de conexao invalido');
    }

    modo = novoModo;

    return obterStatus();
}

function obterStatus() {

    return {

        modo,

        online: modo === 'ONLINE'
    };
}

module.exports = {
    obterModo,
    alterarModo,
    obterStatus
};
