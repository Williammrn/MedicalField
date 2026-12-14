export function limparCPF(valor) {

    return String(valor || '')
        .replace(/\D/g, '')
        .slice(0, 11)
}

export function formatarCPF(valor) {

    return limparCPF(valor)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export function validarCPF(valor) {

    const cpf = limparCPF(valor)

    if (cpf.length !== 11) {
        return false
    }

    if (/^(\d)\1{10}$/.test(cpf)) {
        return false
    }

    for (let tamanho = 9; tamanho <= 10; tamanho++) {

        let soma = 0

        for (let i = 0; i < tamanho; i++) {

            soma += Number(cpf[i]) * (tamanho + 1 - i)
        }

        let digito = (soma * 10) % 11

        if (digito === 10) {
            digito = 0
        }

        if (digito !== Number(cpf[tamanho])) {
            return false
        }
    }

    return true
}
