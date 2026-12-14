import { useEffect, useState } from 'react'

import { Link } from 'react-router-dom'

import {
    listarAtendimentos
} from '../services/admin'

import Paginacao from '../components/Paginacao'

export default function Atendimentos() {

    const [registros, setRegistros] = useState([])
    const [pagina, setPagina] = useState(1)
    const [total, setTotal] = useState(1)
    const [erro, setErro] = useState('')
    const [carregando, setCarregando] = useState(false)

    async function carregar(numero = 1) {

        setErro('')
        setCarregando(true)

        try {

            const resultado =
                await listarAtendimentos(numero)

            setRegistros(resultado.dados)
            setTotal(resultado.totalPaginas)
            setPagina(numero)

        } catch {

            setRegistros([])
            setErro('Não foi possível consultar os atendimentos.')

        } finally {

            setCarregando(false)
        }
    }

    useEffect(() => {

        carregar()

    }, [])

    return (

        <section>

            <h1>Atendimentos</h1>

            <p>Consulte os atendimentos registrados pelas equipes.</p>

            {erro && <div className="erro">{erro}</div>}

            {carregando && <p>Carregando...</p>}

            <div className="painel tabela-container">

                <table>

                    <thead>
                        <tr>
                            <th>Identificador</th>
                            <th>Data e hora</th>
                            <th>Equipe</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>

                    <tbody>

                        {registros.map(item => (

                            <tr key={item.id}>

                                <td>{item.id.slice(0, 8)}</td>

                                <td>
                                    {new Date(item.data_hora_inicio)
                                        .toLocaleString('pt-BR')}
                                </td>

                                <td>{item.equipe || '—'}</td>

                                <td>

                                    <span className={
                                        item.status === 'FINALIZADO'
                                            ? 'status finalizado'
                                            : 'status aberto'
                                    }>

                                        {item.status}

                                    </span>

                                </td>

                                <td>

                                    <Link
                                        className="link-acao"
                                        to={`/atendimentos/${item.id}`}
                                    >
                                        Visualizar
                                    </Link>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                <Paginacao
                    pagina={pagina}
                    total={total}
                    onChange={numero => {
                        if (!carregando) carregar(numero)
                    }}
                />

            </div>

        </section>
    )
}
