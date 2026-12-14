const { obterSessao } = require('./auth.cjs');

function obterIdentidade() {

    const sessao = obterSessao();

    if (!sessao) {

        throw new Error('Profissional nao autenticado');
    }

    if (sessao.profissional?.perfil !== 'SOCORRISTA') {

        throw new Error('Operacao exclusiva do socorrista');
    }

    if (!sessao.profissional?.id ||
        !sessao.dispositivo?.id) {

        throw new Error('Identidade ou dispositivo invalido');
    }

    return {
        profissional_id: sessao.profissional.id,
        dispositivo_id: sessao.dispositivo.id
    };
}

module.exports = {
    obterIdentidade
};
