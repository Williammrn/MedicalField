const { ipcMain } = require('electron');

const sync = require('../services/sync.cjs');

function registrarSyncIPC() {

    ipcMain.handle(
        'sync:status',
        () => sync.obterStatus()
    );

    ipcMain.handle(
        'sync:executar',
        () => sync.sincronizar()
    );
}

module.exports = registrarSyncIPC;
