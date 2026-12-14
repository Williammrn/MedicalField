import {
    createContext,
    useContext,
    useState
} from 'react'

import * as auth from '../services/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {

    const [profissional, setProfissional] = useState(null)

    async function entrar(dados) {

        const resultado = await auth.login(dados)

        setProfissional(resultado)

        return resultado
    }

    async function sair() {

        try {

            await auth.logout()

        } finally {

            setProfissional(null)
        }
    }

    return (

        <AuthContext.Provider value={{

            profissional,

            autenticado: Boolean(profissional),

            entrar,

            sair

        }}>

            {children}

        </AuthContext.Provider>
    )
}

export function useAuth() {

    return useContext(AuthContext)
}
