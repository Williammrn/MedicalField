const entidades = Object.freeze({

    pessoa: 'PEOPLE',

    prontuario: 'MEDICAL',

    atendimento: 'MEDICAL',

    medicamento: 'MEDICAL',

    medicamento_administrado: 'MEDICAL',

    procedimento: 'MEDICAL',

    correcao: 'MEDICAL'

});

function identificarServico(entidade) {

    if (!Object.hasOwn(entidades, entidade)) {

        throw new Error(
            'Entidade de auditoria desconhecida'
        );

    }

    return entidades[entidade];

}

function agrupar(registros) {

    const grupos = {

        PEOPLE: [],

        MEDICAL: []

    };

    for (const registro of registros) {

        const servico = identificarServico(
            registro.entidade
        );

        grupos[servico].push(registro);

    }

    return grupos;

}

module.exports = {

    identificarServico,
    agrupar

};
