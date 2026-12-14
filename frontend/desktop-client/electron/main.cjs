const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');

const registrarAuthIPC = require('./ipc/auth.cjs');
const registrarPessoaIPC = require('./ipc/pessoa.cjs');
const registrarAtendimentoIPC = require('./ipc/atendimento.cjs');
const registrarRegistrosIPC = require('./ipc/registros.cjs');
const registrarConexaoIPC = require('./ipc/conexao.cjs');
const registrarSyncIPC = require('./ipc/sync.cjs');
const syncTimer = require('./services/sync-timer.cjs');

const {
    iniciarBanco,
    obterBanco,
    fecharBanco
} = require('./database/connection.cjs');

function criarJanela() {

    const janela = new BrowserWindow({

        width: 1280,
        height: 800,

        minWidth: 900,
        minHeight: 600,

        title: 'MedicalField',
        autoHideMenuBar: true,

        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    janela.webContents.setWindowOpenHandler(() => ({
        action: 'deny'
    }));

    janela.webContents.on('will-navigate', evento => {
        evento.preventDefault();
    });

    if (process.env.NODE_ENV === 'development') {

        janela.loadURL('http://localhost:5173');

    } else {

        janela.loadFile(
            path.join(__dirname, '../dist/index.html')
        );
    }
}

app.whenReady().then(() => {

    iniciarBanco();

    registrarAuthIPC();
    registrarPessoaIPC();
    registrarAtendimentoIPC();
    registrarRegistrosIPC();
    registrarConexaoIPC();
    registrarSyncIPC();
    syncTimer.iniciarSincronizacaoAutomatica();

    ipcMain.handle('database:status', () => {

        const resultado = obterBanco().prepare(
            'SELECT sqlite_version() AS versao'
        ).get();

        return {
            conectado: true,
            versao: resultado.versao
        };
    });

    criarJanela();

}).catch(erro => {

    console.error(erro);
    app.quit();
});

app.on('window-all-closed', () => {
    app.quit();
});

app.on('before-quit', () => {
    fecharBanco();
});

app.on('before-quit', () => {

    syncTimer.pararSincronizacaoAutomatica();
});
