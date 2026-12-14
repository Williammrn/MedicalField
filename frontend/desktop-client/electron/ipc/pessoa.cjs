const { ipcMain } = require('electron');

const pessoa = require('../services/pessoa.cjs');

function registrarPessoaIPC() {

    ipcMain.handle('pessoa:buscar-cpf', (_, cpf) => {

        return pessoa.buscarPorCPF(cpf);
    });

    ipcMain.handle('pessoa:cadastrar', (_, dados) => {

        return pessoa.cadastrar(dados);
    });
}

module.exports = registrarPessoaIPC;
