const { ipcMain } = require('electron');

const registros = require(
    '../services/registros.cjs'
);

function registrarRegistrosIPC() {

    ipcMain.handle('registros:catalogo', () =>
        registros.listarMedicamentos()
    );

    ipcMain.handle(
        'registros:medicamento',
        (_, id, dados) =>
            registros.registrarMedicamento(id, dados)
    );

    ipcMain.handle(
        'registros:procedimento',
        (_, id, dados) =>
            registros.registrarProcedimento(id, dados)
    );

    ipcMain.handle(
        'registros:consultar',
        (_, id) =>
            registros.consultar(id)
    );

    ipcMain.handle(
        'registros:finalizar',
        (_, id) =>
            registros.finalizar(id)
    );
}

module.exports = registrarRegistrosIPC;
