export default function Home({ setPagina }) {

    const atalhos = [

        {
            titulo: 'Pacientes',
            descricao: 'Consultar e cadastrar pacientes',
            pagina: 'Pacientes'
        },

        {
            titulo: 'Novo atendimento',
            descricao: 'Registrar um atendimento',
            pagina: 'Atendimentos'
        },

        {
            titulo: 'Histórico',
            descricao: 'Consultar atendimentos anteriores',
            pagina: 'Histórico'
        },

        {
            titulo: 'Sincronização',
            descricao: 'Consultar registros pendentes',
            pagina: 'Sincronização'
        }
    ]

    return (

        <section>

            <h1>Visão geral</h1>

            <p>Selecione uma funcionalidade para começar.</p>

            <div className="atalhos">

                {atalhos.map(item => (

                    <button
                        className="atalho"
                        key={item.titulo}
                        onClick={() => setPagina(item.pagina)}
                    >

                        <h3>{item.titulo}</h3>

                        <p>{item.descricao}</p>

                    </button>

                ))}

            </div>

        </section>
    )
}
