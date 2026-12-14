import { NavLink } from 'react-router-dom'

const menus = [

    ['/', 'Dashboard'],

    ['/pacientes', 'Pacientes'],

    ['/atendimentos', 'Atendimentos'],

    ['/profissionais', 'Profissionais'],

    ['/auditoria', 'Auditoria']
]

export default function Sidebar({ onLogout }) {

    return (

        <aside className="sidebar">

            <div className="sidebar-marca">

                <h2>+ MedicalField</h2>

                <small>ADMINISTRAÇÃO</small>

            </div>

            <nav>

                {menus.map(([rota, titulo]) => (

                    <NavLink
                        key={rota}
                        to={rota}
                        end={rota === '/'}
                        className={({ isActive }) =>
                            isActive ? 'menu ativo' : 'menu'
                        }
                    >

                        {titulo}

                    </NavLink>

                ))}

            </nav>

            <button
                className="botao-sair"
                onClick={onLogout}
            >

                Encerrar sessão

            </button>

        </aside>
    )
}
