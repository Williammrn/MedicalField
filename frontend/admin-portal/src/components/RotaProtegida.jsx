import {
    Navigate,
    Outlet
} from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext'

export default function RotaProtegida() {

    const { profissional } = useAuth()

    if (
        !profissional ||
        profissional.perfil !== 'ADMIN'
    ) {

        return <Navigate to="/login" replace />
    }

    return <Outlet />
}
