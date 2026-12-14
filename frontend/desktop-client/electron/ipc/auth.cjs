const { ipcMain } = require('electron');

const auth = require('../services/auth.cjs');

function registrarAuthIPC() {

    ipcMain.handle('auth:login', (_, dados) => {
        return auth.login(dados);
    });

    ipcMain.handle('auth:logout', () => {
        return auth.logout();
    });

    ipcMain.handle('auth:session', () => {

        const sessao = auth.obterSessao();

        if (!sessao) {
            return null;
        }

        return {
            profissional: sessao.profissional,
            dispositivo: sessao.dispositivo
        };
    });
}

module.exports = registrarAuthIPC;
