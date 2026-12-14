import ControleConexao from '../components/ControleConexao'
import { useEffect, useState } from 'react'

import Sidebar from '../components/Sidebar'

import Home from './Home'
import Pacientes from './Pacientes'
import Atendimentos from './Atendimentos'
import Historico from './Historico'
import Sincronizacao from './Sincronizacao'

export default function Dashboard({
    profissional,
    onLogout
}) {

    const [pagina, setPagina] = useState('Início')
    const [banco, setBanco] = useState(false)
    const [paciente, setPaciente] = useState(null)

    useEffect(() => {

        window.medicalfield.database.status()
            .then(resposta => setBanco(resposta.conectado))
            .catch(() => setBanco(false))

    }, [])

    function navegar(novaPagina) {

        setPaciente(null)
        setPagina(novaPagina)
    }

    function iniciarAtendimento(pessoa) {

        setPaciente(pessoa)
        setPagina('Atendimentos')
    }

    function renderizarPagina() {

        switch (pagina) {

            case 'Início':

                return <Home setPagina={navegar} />

            case 'Pacientes':

                return (
                    <Pacientes
                        onAtendimento={iniciarAtendimento}
                    />
                )

            case 'Sincronização':
                return <Sincronizacao />

            case 'Histórico':
                return <Historico />

            case 'Atendimentos':

                if (!paciente) {
                    return (
                        <Pacientes
                            modoAtendimento={true}
                            onAtendimento={iniciarAtendimento}
                        />
                    )
                }

                return (
                    <Atendimentos
                        key={paciente?.id || 'sem-paciente'}
                        paciente={paciente}
                        voltar={() => navegar('Pacientes')}
                    />
                )

            default:

                return (
                    <section className="pagina">

                        <h1>{pagina}</h1>

                        <p>Funcionalidade em desenvolvimento.</p>

                    </section>
                )
        }
    }

    return (

        <div className="dashboard">

            <Sidebar
                pagina={pagina}
                setPagina={navegar}
                onLogout={onLogout}
            />

            <main className="conteudo">

                <header className="topbar">

                    <div>

                        <strong>{profissional.nome}</strong>

                        <p>{profissional.perfil}</p>

                    </div>

                    <div className="status-banco">

                        <span className={
                            banco
                                ? 'indicador conectado'
                                : 'indicador'
                        } />

                        {banco
                            ? 'SQLite disponível'
                            : 'SQLite indisponível'}

                    </div>

                
        <ControleConexao />

        </header>
        

                {renderizarPagina()}

            </main>

        </div>
    )
}
