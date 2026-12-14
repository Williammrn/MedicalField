const axios = require('axios');

const {
    AUTH_URL,
    DEVICE_ID
} = require('./config.cjs');

const {
    registrarLoginLocal
} = require('./local-auth.cjs');

const {
    autenticarOffline
} = require('./offline-auth.cjs');

const conexao = require('./conexao.cjs');

let sessao = null;

function obterSessao() {

    if (
        sessao &&
        sessao.autorizacao_expira_em &&
        Date.parse(sessao.autorizacao_expira_em) <= Date.now()
    ) {

        sessao = null;
    }

    return sessao;
}

function respostaLogin() {

    return {

        sucesso: true,

        profissional: sessao.profissional,

        dispositivo: sessao.dispositivo,

        modo: sessao.modo
    };
}

async function login(dados) {

    if (obterSessao()) {

        return {
            sucesso: false,
            mensagem: 'Encerre a sessao atual primeiro.'
        };
    }

    if (
        typeof dados?.senha !== 'string' ||
        !dados.senha ||
        dados.senha.length > 256
    ) {

        return {
            sucesso: false,
            mensagem: 'Credenciais invalidas.'
        };
    }

    const credenciais = {

        tipo_registro: String(
            dados.tipo_registro || ''
        ).trim().toUpperCase(),

        numero_registro: String(
            dados.numero_registro || ''
        ).trim(),

        uf: String(
            dados.uf || ''
        ).trim().toUpperCase(),

        senha: dados.senha
    };

    if (conexao.obterModo() === 'OFFLINE') {

        try {

            sessao = autenticarOffline(credenciais);

            return respostaLogin();

        } catch (erro) {

            return {

                sucesso: false,

                mensagem: erro.message
            };
        }
    }

    try {

        console.log('[LOGIN] Iniciando requisicao');

        const resposta = await axios.post(
            `${AUTH_URL}/auth/login`,
            {
                ...credenciais,

                identificador_dispositivo: DEVICE_ID
            },
            {
                timeout: 5000
            }
        );

        const resultado = resposta.data;

        console.log('[LOGIN] HTTP:', resposta.status);

        console.log('[LOGIN] Validacao:', {
            tokenRecebido: Boolean(resultado.access_token),
            perfil: resultado.profissional?.perfil,
            dispositivoRecebido: Boolean(resultado.dispositivo?.id)
        });

        if (
            !resultado.access_token ||
            resultado.profissional?.perfil !== 'SOCORRISTA' ||
            !resultado.dispositivo?.id
        ) {

            throw new Error(
                'Identidade ou dispositivo invalido'
            );
        }

        console.log('[LOGIN] Gravando no SQLite');

        registrarLoginLocal(
            resultado,
            credenciais
        );

        console.log('[LOGIN] SQLite atualizado');

        sessao = {

            access_token: resultado.access_token,

            refresh_token: resultado.refresh_token,

            access_expira_em:
                Date.now() +
                Number(resultado.expires_in || 900) * 1000,

            profissional: resultado.profissional,

            dispositivo: resultado.dispositivo,

            modo: 'ONLINE',

            autorizacao_expira_em: new Date(
                Date.now() + 72 * 60 * 60 * 1000
            ).toISOString()
        };

        return respostaLogin();

    } catch (erro) {

        console.error('[LOGIN] Erro:', {
            tipo: erro.name,
            mensagem: erro.message,
            codigo: erro.code,
            status: erro.response?.status
        });

        sessao = null;

        if ([401, 403].includes(erro.response?.status)) {

            return {

                sucesso: false,

                mensagem: 'Credenciais ou dispositivo invalidos.'
            };
        }

        return {

            sucesso: false,

            mensagem:
                'Nao foi possivel concluir o login online.'
        };
    }
}

async function logout() {

    const anterior = sessao;

    sessao = null;

    if (
        conexao.obterModo() === 'ONLINE' &&
        anterior?.access_token
    ) {

        try {

            await axios.post(
                `${AUTH_URL}/auth/logout`,
                {},
                {
                    headers: {
                        Authorization:
                            `Bearer ${anterior.access_token}`
                    },

                    timeout: 3000
                }
            );

        } catch {

            // A sessao local permanece encerrada.
        }
    }

    return {
        sucesso: true
    };
}

async function alterarModo(modo) {

    if (!['ONLINE', 'OFFLINE'].includes(modo)) {
        throw new Error('Modo de conexao invalido');
    }

    const atual = obterSessao();

    if (!atual) {
        return conexao.alterarModo(modo);
    }

    if (modo === conexao.obterModo()) {
        return conexao.obterStatus();
    }

    if (modo === 'OFFLINE') {

        sessao = {
            ...atual,
            modo: 'OFFLINE'
        };

        return conexao.alterarModo('OFFLINE');
    }

    if (
        !atual.access_token ||
        !(atual.access_expira_em > Date.now())
    ) {
        throw new Error(
            'Sessao online expirada. Entre novamente online.'
        );
    }

    await axios.get(
        `${AUTH_URL}/auth/me`,
        {
            headers: {
                Authorization: `Bearer ${atual.access_token}`
            },
            timeout: 5000
        }
    );

    if (
        obterSessao() !== atual ||
        conexao.obterModo() !== 'OFFLINE'
    ) {
        throw new Error('Sessao alterada durante a reconexao');
    }

    sessao = {
        ...atual,
        modo: 'ONLINE'
    };

    return conexao.alterarModo('ONLINE');
}

module.exports = {
    login,
    logout,
    obterSessao,
    alterarModo
};
