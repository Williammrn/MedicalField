const axios = require('axios');

const {
    AUTH_URL,
    PEOPLE_URL,
    MEDICAL_URL
} = require('./config.cjs');

const { obterSessao } = require('./auth.cjs');

const conexao = require('./conexao.cjs');

const servidores = {
    AUTH: AUTH_URL,
    PEOPLE: PEOPLE_URL,
    MEDICAL: MEDICAL_URL
};

async function requisitar(servico, metodo, rota, dados) {

    if (conexao.obterModo() !== 'ONLINE') {
        throw new Error('Aplicativo em modo offline');
    }

    const sessao = obterSessao();

    if (!sessao?.access_token) {
        throw new Error('Realize o login online');
    }

    if (sessao.access_expira_em <= Date.now()) {
        throw new Error('Sessao expirada. Entre novamente.');
    }

    if (!Object.hasOwn(servidores, servico)) {
        throw new Error('Servico invalido');
    }

    const resposta = await axios({
        method: metodo,
        url: `${servidores[servico]}${rota}`,
        data: dados,
        timeout: 10000,
        maxRedirects: 0,
        headers: {
            Authorization: `Bearer ${sessao.access_token}`
        }
    });

    if (
        obterSessao() !== sessao ||
        conexao.obterModo() !== 'ONLINE'
    ) {
        throw new Error('Sessao ou conexao alterada');
    }

    return resposta.data;
}

module.exports = {
    requisitar
};
