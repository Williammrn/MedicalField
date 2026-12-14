const { ipcMain } = require('electron');

const atendimento = require(
    '../services/atendimento.cjs'
);

function registrarAtendimentoIPC() {

    ipcMain.handle(
        'atendimento:criar',
        (_, pessoaId, dados) => {

            return atendimento.criar(pessoaId, dados);
        }
    );

    ipcMain.handle('atendimento:listar', () => {

        return atendimento.listar();
    });
}

module.exports = registrarAtendimentoIPC;
