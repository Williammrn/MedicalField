import { useEffect, useState } from 'react'

import { Link } from 'react-router-dom'

import {
    carregarDashboard
} from '../services/dashboard'

export default function Dashboard() {

    const [dados, setDados] = useState(null)
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')

    async function carregar() {

        setCarregando(true)
        setErro('')

        try {

            setDados(await carregarDashboard())

        } catch {

            setErro('Não foi possível carregar os indicadores.')

        } finally {

            setCarregando(false)
        }
    }

    useEffect(() => {

        carregar()

    }, [])

    const indicadores = [

        ['Pacientes cadastrados', dados?.pacientes],

        ['Atendimentos registrados', dados?.atendimentos],

        ['Profissionais cadastrados', dados?.profissionais]
    ]

    return (

        <section>

            <div className="cabecalho-pagina">

                <div>

                    <h1>Visão geral</h1>

                    <p>
                        Acompanhe os registros do MedicalField.
                    </p>

                </div>

                <button
                    className="botao-principal"
                    onClick={carregar}
                    disabled={carregando}
                >

                    {carregando
                        ? 'Carregando...'
                        : 'Atualizar'}

                </button>

            </div>

            {erro && <div className="erro">{erro}</div>}

            <div className="indicadores">

                {indicadores.map(([titulo, valor]) => (

                    <article
                        className="indicador-card"
                        key={titulo}
                    >

                        <p>{titulo}</p>

                        <h2>{valor ?? '—'}</h2>

                        {valor == null && !carregando && (

                            <small>Indicador indisponível</small>

                        )}

                    </article>

                ))}

            </div>

            <div className="painel">

                <h2>Acesso rápido</h2>

                <div className="atalhos">

                    <Link to="/pacientes">
                        Consultar pacientes
                    </Link>

                    <Link to="/atendimentos">
                        Consultar atendimentos
                    </Link>

                    <Link to="/profissionais">
                        Gerenciar profissionais
                    </Link>

                    <Link to="/auditoria">
                        Consultar auditoria
                    </Link>

                </div>

            </div>

            <div className="painel">

                <h2>Atendimentos recentes</h2>

                {!carregando && dados?.recentes === null && (

                    <p>Não foi possível consultar os registros.</p>

                )}

                {dados?.recentes?.length === 0 && (

                    <p>Nenhum atendimento encontrado.</p>

                )}

                {dados?.recentes?.map(item => (

                    <div
                        className="registro-linha"
                        key={item.id}
                    >

                        <div>

                            <strong>
                                Atendimento #{item.id.slice(0, 8)}
                            </strong>

                            <p>
                                {new Date(item.data_hora_inicio)
                                    .toLocaleString('pt-BR')}
                            </p>

                        </div>

                        <span className={
                            item.status === 'FINALIZADO'
                                ? 'status finalizado'
                                : 'status aberto'
                        }>

                            {item.status}

                        </span>

                    </div>

                ))}

            </div>

        </section>
    )
}
