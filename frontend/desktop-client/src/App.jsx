import { useEffect, useState } from 'react'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'

import './styles/global.css'

export default function App() {

    const [profissional, setProfissional] = useState(null)
    const [carregando, setCarregando] = useState(true)

    useEffect(() => {

        window.medicalfield.auth.session()

            .then(sessao => {

                if (sessao) {
                    setProfissional(sessao.profissional)
                }
            })

            .catch(() => setProfissional(null))

            .finally(() => setCarregando(false))

    }, [])

    async function sair() {

        try {

            await window.medicalfield.auth.logout()

        } finally {

            setProfissional(null)
        }
    }

    if (carregando) {

        return (
            <main className="container">
                Carregando MedicalField...
            </main>
        )
    }

    if (!profissional) {

        return <Login onLogin={setProfissional} />
    }

    return (

        <Dashboard
            profissional={profissional}
            onLogout={sair}
        />

    )
}
