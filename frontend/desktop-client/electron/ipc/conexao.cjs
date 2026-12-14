const { ipcMain } = require('electron');

const conexao = require(
    '../services/conexao.cjs'
);

const auth = require(
    '../services/auth.cjs'
);

function registrarConexaoIPC() {

    ipcMain.handle(
        'conexao:status',
        () => conexao.obterStatus()
    );

    ipcMain.handle(
        'conexao:alterar',
        (_, modo) => auth.alterarModo(modo)
    );
}

module.exports = registrarConexaoIPC;
