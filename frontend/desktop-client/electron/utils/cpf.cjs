function validarCPF(valor) {

    const cpf = String(valor || '')
        .replace(/\D/g, '');

    if (cpf.length !== 11) {
        return false;
    }

    if (/^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    for (let tamanho = 9; tamanho <= 10; tamanho++) {

        let soma = 0;

        for (let i = 0; i < tamanho; i++) {

            soma += Number(cpf[i]) *
                (tamanho + 1 - i);
        }

        let digito = (soma * 10) % 11;

        if (digito === 10) {
            digito = 0;
        }

        if (digito !== Number(cpf[tamanho])) {
            return false;
        }
    }

    return true;
}

module.exports = {
    validarCPF
};
