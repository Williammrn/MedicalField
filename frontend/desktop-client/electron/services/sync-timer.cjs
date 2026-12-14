const {
    sincronizarAutomaticamente
} = require('./sync.cjs');

let timer = null;

function iniciarSincronizacaoAutomatica() {

    if (timer) return;

    timer = setInterval(() => {

        sincronizarAutomaticamente()
            .catch(() => {
                console.error(
                    'Sincronizacao automatica indisponivel'
                );
            });

    }, 30000);
}

function pararSincronizacaoAutomatica() {

    if (timer) {

        clearInterval(timer);

        timer = null;
    }
}

module.exports = {

    iniciarSincronizacaoAutomatica,

    pararSincronizacaoAutomatica
};
