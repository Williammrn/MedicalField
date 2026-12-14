import {
    Outlet,
    useNavigate
} from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext'

import Sidebar from './Sidebar'

export default function Layout() {

    const { profissional, sair } = useAuth()

    const navigate = useNavigate()

    async function logout() {

        try {

            await sair()

        } finally {

            navigate('/login', { replace: true })
        }
    }

    return (

        <div className="layout">

            <Sidebar onLogout={logout} />

            <main className="conteudo">

                <header className="topbar">

                    <div>

                        <strong>Painel administrativo</strong>

                        <p>MedicalField</p>

                    </div>

                    <div className="usuario">

                        <strong>{profissional.nome}</strong>

                        <small>Administrador</small>

                    </div>

                </header>

                <div className="conteudo-pagina">

                    <Outlet />

                </div>

            </main>

        </div>
    )
}
