import axios from 'axios'

let accessToken = null

export function definirToken(token) {

    accessToken = token
}

function criarApi(baseURL) {

    const api = axios.create({

        baseURL,

        timeout: 10000
    })

    api.interceptors.request.use(config => {

        if (accessToken) {

            config.headers.Authorization =
                `Bearer ${accessToken}`
        }

        return config
    })

    return api
}

export const authApi = criarApi('/api/auth')

export const peopleApi = criarApi('/api/people')

export const medicalApi = criarApi('/api/medical')
