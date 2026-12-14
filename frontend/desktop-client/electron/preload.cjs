const {
    contextBridge,
    ipcRenderer
} = require('electron');

contextBridge.exposeInMainWorld('medicalfield', {

    sync: {

        executar: () =>
            ipcRenderer.invoke('sync:executar'),


        status: () =>
            ipcRenderer.invoke('sync:status')
    },


    conexao: {

        status: () =>
            ipcRenderer.invoke('conexao:status'),

        alterar: modo =>
            ipcRenderer.invoke(
                'conexao:alterar', modo
            )
    },


    database: {
        status: () =>
            ipcRenderer.invoke('database:status')
    },

    auth: {
        login: dados =>
            ipcRenderer.invoke('auth:login', dados),

        logout: () =>
            ipcRenderer.invoke('auth:logout'),

        session: () =>
            ipcRenderer.invoke('auth:session')
    },

    pessoa: {
        buscarPorCPF: cpf =>
            ipcRenderer.invoke('pessoa:buscar-cpf', cpf),

        cadastrar: dados =>
            ipcRenderer.invoke('pessoa:cadastrar', dados)
    },

    atendimento: {
        criar: (id, dados) =>
            ipcRenderer.invoke(
                'atendimento:criar', id, dados
            ),

        listar: () =>
            ipcRenderer.invoke('atendimento:listar')
    },

    registros: {
        catalogo: () =>
            ipcRenderer.invoke('registros:catalogo'),

        medicamento: (id, dados) =>
            ipcRenderer.invoke(
                'registros:medicamento', id, dados
            ),

        procedimento: (id, dados) =>
            ipcRenderer.invoke(
                'registros:procedimento', id, dados
            ),

        consultar: id =>
            ipcRenderer.invoke(
                'registros:consultar', id
            ),

        finalizar: id =>
            ipcRenderer.invoke(
                'registros:finalizar', id
            )
    }
});
