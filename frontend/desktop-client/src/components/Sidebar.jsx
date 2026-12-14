export default function Sidebar({
    pagina,
    setPagina,
    onLogout
}) {

    const menus = [
        'Início',
        'Pacientes',
        'Atendimentos',
        'Histórico',
        'Sincronização'
    ]

    return (

        <aside className="sidebar">

            <h2>+ MedicalField</h2>

            <nav>

                {menus.map(menu => (

                    <button
                        key={menu}
                        className={
                            pagina === menu ? 'ativo' : ''
                        }
                        onClick={() => setPagina(menu)}
                    >
                        {menu}
                    </button>

                ))}

            </nav>

            <button
                className="sair"
                onClick={onLogout}
            >
                Sair
            </button>

        </aside>
    )
}
