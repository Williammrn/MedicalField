import {
    authApi,
    peopleApi,
    medicalApi
} from './api'

async function listar(api, rota, pagina = 1) {

    const { data } = await api.get(rota, {
        params: api !== authApi
            ? { page: pagina, limit: 20 }
            : { pagina, limite: 20 }
    })

    if (Array.isArray(data)) {

        return {
            dados: data,
            totalPaginas: 1
        }
    }

    if (!Array.isArray(data.dados)) {
        throw new Error('Formato de resposta invalido')
    }

    return {
        dados: data.dados,
        totalPaginas:
            data.paginacao?.total_paginas ?? 1
    }
}

/* Pacientes */

export function listarPacientes(pagina) {

    return listar(peopleApi, '/pessoa', pagina)
}

export async function buscarPaciente(cpf) {

    const { data } = await peopleApi.get(
        `/pessoa/cpf/${cpf}`
    )

    return data
}

/* Atendimentos */

export function listarAtendimentos(pagina) {

    return listar(
        medicalApi,
        '/atendimento',
        pagina
    )
}

export async function buscarAtendimento(id) {

    const { data } = await medicalApi.get(
        `/atendimento/${id}`
    )

    return data
}

export async function buscarProntuario(id) {

    const { data } = await medicalApi.get(
        `/prontuario/${id}`
    )

    return data
}

export async function buscarPessoa(id) {

    const { data } = await peopleApi.get(
        `/pessoa/${id}`
    )

    return data
}

export async function listarMedicamentos(id) {

    return listar(
        medicalApi,
        `/atendimento/${id}/medicamentos`
    )
}

export async function listarProcedimentos(id) {

    return listar(
        medicalApi,
        `/atendimento/${id}/procedimentos`
    )
}

/* Profissionais */

export function listarProfissionais(pagina) {

    return listar(
        authApi,
        '/profissional',
        pagina
    )
}

export async function cadastrarProfissional(dados) {

    const { data } = await authApi.post(
        '/profissional',
        dados
    )

    return data
}

/* Documentos */

export async function gerarPDF(atendimentoId) {

    const { data } = await medicalApi.post(
        `/atendimento/${atendimentoId}/pdf`
    )

    return data
}

export async function baixarPDF(documentoId) {

    const { data } = await medicalApi.get(
        `/documento/${documentoId}/download`,
        {
            responseType: 'blob'
        }
    )

    const url = URL.createObjectURL(data)

    const link = document.createElement('a')

    link.href = url
    link.download = `medicalfield-${documentoId}.pdf`

    document.body.appendChild(link)

    link.click()
    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function enviarEmail(documentoId, destinatario) {

    const { data } = await medicalApi.post(
        `/documento/${documentoId}/email`,
        {
            destinatario
        }
    )

    return data
}

/* Auditoria */

export function listarLogs(servico, pagina) {

    const apis = {
        AUTH: authApi,
        PEOPLE: peopleApi,
        MEDICAL: medicalApi
    }

    if (!apis[servico]) {
        throw new Error('Servico invalido')
    }

    return listar(
        apis[servico],
        '/log',
        pagina
    )
}


export function listarLogsSocorristas(servico, pagina) {

    const apis = {

        PEOPLE: peopleApi,

        MEDICAL: medicalApi
    }

    if (!apis[servico]) {
        throw new Error('Servico invalido')
    }

    return listar(
        apis[servico],
        '/log/client',
        pagina
    )
}
