function normalizarCpf(cpf) {
    if (typeof cpf !== 'string') {
        return '';
    }

    return cpf.trim().replace(/[.\-]/g, '');
}

function validarCpf(cpf) {
    cpf = normalizarCpf(cpf);

    if (!/^\d{11}$/.test(cpf)) {
        return false;
    }

    if (/^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    function calcularDigito(quantidade) {
        let soma = 0;

        for (let i = 0; i < quantidade; i++) {
            soma += Number(cpf[i]) *
                (quantidade + 1 - i);
        }

        const resto = (soma * 10) % 11;

        return resto === 10 ? 0 : resto;
    }

    const primeiroDigito = calcularDigito(9);
    const segundoDigito = calcularDigito(10);

    return primeiroDigito === Number(cpf[9]) &&
           segundoDigito === Number(cpf[10]);
}

module.exports = {
    normalizarCpf,
    validarCpf
};
