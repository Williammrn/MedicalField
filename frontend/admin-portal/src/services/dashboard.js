import {
    authApi,
    peopleApi,
    medicalApi
} from './api'

async function consultarTotal(api, rota) {

    const resposta = await api.get(rota, {

        params: api !== authApi
            ? { page: 1, limit: 1 }
            : { pagina: 1, limite: 1 }
    })

    const total =
        resposta.data?.paginacao?.total_registros

    return Number.isInteger(total)
        ? total
        : null
}

export async function carregarDashboard() {

    const resultados = await Promise.allSettled([

        consultarTotal(peopleApi, '/pessoa'),

        consultarTotal(medicalApi, '/atendimento'),

        consultarTotal(authApi, '/profissional'),

        medicalApi.get('/atendimento', {

            params: { page: 1, limit: 5 }
        })
    ])

    function valor(indice) {

        const resultado = resultados[indice]

        return resultado.status === 'fulfilled'
            ? resultado.value
            : null
    }

    const recentes = valor(3)?.data?.dados

    return {

        pacientes: valor(0),

        atendimentos: valor(1),

        profissionais: valor(2),

        recentes: Array.isArray(recentes)
            ? recentes
            : null
    }
}
