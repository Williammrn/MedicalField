function numero(valor, minimo = null, maximo = null, inteiro = false) {

    if (valor === undefined || valor === null || valor === '') {
        return null;
    }

    if (
        typeof valor !== 'number' &&
        typeof valor !== 'string'
    ) {
        throw new Error('Valor numerico invalido');
    }

    const resultado = Number(valor);

    if (!Number.isFinite(resultado)) {
        throw new Error('Valor numerico invalido');
    }

    if (inteiro && !Number.isInteger(resultado)) {
        throw new Error('Valor inteiro obrigatorio');
    }

    if (minimo !== null && resultado < minimo) {
        throw new Error('Valor fora do intervalo');
    }

    if (maximo !== null && resultado > maximo) {
        throw new Error('Valor fora do intervalo');
    }

    return resultado;
}

function texto(valor, limite) {

    if (valor === undefined || valor === null) {
        return null;
    }

    if (typeof valor !== 'string') {
        throw new Error('Texto invalido');
    }

    const resultado = valor.trim();

    if (resultado.length > limite) {
        throw new Error('Limite de caracteres excedido');
    }

    return resultado || null;
}

function validarAtendimento(dados) {

    const equipe = texto(dados.equipe, 100);

    if (!equipe) {
        throw new Error('Equipe obrigatoria');
    }


    const protocolo = texto(
        dados.protocolo_triagem, 20
    )?.toUpperCase() || null;

    const classificacao = texto(
        dados.classificacao_triagem, 20
    )?.toUpperCase() || null;

    const classificacoes = {
        MANCHESTER: [
            'VERMELHO', 'LARANJA',
            'AMARELO', 'VERDE', 'AZUL'
        ],
        START: [
            'VERMELHO', 'AMARELO',
            'VERDE', 'PRETO'
        ]
    };

    if (protocolo && !Object.hasOwn(classificacoes, protocolo)) {
        throw new Error('Protocolo invalido');
    }

    if (
        classificacao &&
        !classificacoes[protocolo]?.includes(classificacao)
    ) {
        throw new Error('Classificacao invalida');
    }

    return {

        equipe,

        local_ocorrencia: texto(
            dados.local_ocorrencia, 2000
        ),

        pressao_sistolica: numero(
            dados.pressao_sistolica, 0, null, true
        ),

        pressao_diastolica: numero(
            dados.pressao_diastolica, 0, null, true
        ),

        frequencia_cardiaca: numero(
            dados.frequencia_cardiaca, 0, null, true
        ),

        frequencia_respiratoria: numero(
            dados.frequencia_respiratoria, 0, null, true
        ),

        saturacao: numero(dados.saturacao, 0, 100),

        temperatura: numero(dados.temperatura),

        glasgow_ocular: numero(
            dados.glasgow_ocular, 1, 4, true
        ),

        glasgow_verbal: numero(
            dados.glasgow_verbal, 1, 5, true
        ),

        glasgow_motor: numero(
            dados.glasgow_motor, 1, 6, true
        ),

        protocolo_triagem: protocolo,

        classificacao_triagem: classificacao,

        observacoes: texto(dados.observacoes, 10000),

        destino_paciente: texto(
            dados.destino_paciente, 100
        ),

        hospital_destino: texto(
            dados.hospital_destino, 150
        )
    };
}

module.exports = {
    validarAtendimento
};
