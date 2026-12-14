import {
    authApi,
    definirToken
} from './api'

export async function login(dados) {

    const resposta = await authApi.post(
        '/auth/login',
        dados
    )

    const resultado = resposta.data

    if (
        !resultado.access_token ||
        resultado.profissional?.perfil !== 'ADMIN'
    ) {

        definirToken(null)

        throw new Error(
            'Acesso exclusivo de administradores.'
        )
    }

    definirToken(resultado.access_token)

    return resultado.profissional
}

export async function logout() {

    try {

        await authApi.post('/auth/logout')

    } finally {

        definirToken(null)
    }
}
