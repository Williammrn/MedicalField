import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom'

import { AuthProvider } from './contexts/AuthContext'

import RotaProtegida from './components/RotaProtegida'
import Layout from './components/Layout'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Pacientes from './pages/Pacientes'
import Atendimentos from './pages/Atendimentos'
import DetalhesAtendimento from './pages/DetalhesAtendimento'
import Profissionais from './pages/Profissionais'
import Auditoria from './pages/Auditoria'

export default function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <Routes>

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route element={<RotaProtegida />}>

                        <Route element={<Layout />}>

                            <Route
                                index
                                element={<Dashboard />}
                            />

                            <Route
                                path="/pacientes"
                                element={<Pacientes />}
                            />

                            <Route
                                path="/atendimentos"
                                element={<Atendimentos />}
                            />

                            <Route
                                path="/atendimentos/:id"
                                element={<DetalhesAtendimento />}
                            />

                            <Route
                                path="/profissionais"
                                element={<Profissionais />}
                            />

                            <Route
                                path="/auditoria"
                                element={<Auditoria />}
                            />

                        </Route>

                    </Route>

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>

            </AuthProvider>

        </BrowserRouter>
    )
}
