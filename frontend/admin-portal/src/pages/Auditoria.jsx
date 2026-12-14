import { useEffect, useState } from 'react'

import {
    listarLogs,
    listarLogsSocorristas
} from '../services/admin'

import Paginacao from '../components/Paginacao'

export default function Auditoria() {

    const [origem, setOrigem] = useState('CLIENTE')
    const [servico, setServico] = useState('MEDICAL')

    const [logs, setLogs] = useState([])
    const [pagina, setPagina] = useState(1)
    const [total, setTotal] = useState(1)

    const [erro, setErro] = useState('')
    const [carregando, setCarregando] = useState(false)

    const [atualizacao, setAtualizacao] = useState(0)
    const [ultimaConsulta, setUltimaConsulta] = useState(null)

    const cliente = origem === 'CLIENTE'

    useEffect(() => {

        let ativo = true

        setErro('')
        setLogs([])
        setCarregando(true)

        const consultar = cliente
            ? listarLogsSocorristas
            : listarLogs

        consultar(servico, pagina)

            .then(resultado => {

                if (!ativo) return

                setLogs(resultado.dados)
                setTotal(resultado.totalPaginas)
                setUltimaConsulta(new Date())
            })

            .catch(() => {

                if (ativo) {
                    setErro(
                        'Não foi possível consultar os logs.'
                    )
                }
            })

            .finally(() => {

                if (ativo) setCarregando(false)
            })

        return () => {
            ativo = false
        }

    }, [origem, servico, pagina, atualizacao])

    function alterarOrigem(valor) {

        setOrigem(valor)
        setPagina(1)

        if (
            valor === 'CLIENTE' &&
            servico === 'AUTH'
        ) {
            setServico('MEDICAL')
        }
    }

    function formatarData(valor) {

        return valor
            ? new Date(valor).toLocaleString('pt-BR')
            : '—'
    }

    return (

        <section>

            <h1>Auditoria</h1>

            <p>
                Consulte as operações dos socorristas
                e as requisições das APIs.
            </p>

            <div className="filtros">

                <select
                    aria-label="Origem dos registros"
                    value={origem}
                    onChange={e =>
                        alterarOrigem(e.target.value)
                    }
                >

                    <option value="CLIENTE">
                        Operações dos socorristas
                    </option>

                    <option value="HTTP">
                        Requisições HTTP
                    </option>

                </select>

                <select
                    aria-label="Serviço"
                    value={servico}
                    onChange={e => {
                        setServico(e.target.value)
                        setPagina(1)
                    }}
                >

                    {!cliente && (

                        <option value="AUTH">
                            Java — Autenticação
                        </option>
                    )}

                    <option value="PEOPLE">
                        Node.js — Pacientes
                    </option>

                    <option value="MEDICAL">
                        Python — Atendimentos
                    </option>

                </select>

                <button
                    type="button"
                    disabled={carregando}
                    onClick={() =>
                        setAtualizacao(valor => valor + 1)
                    }
                >

                    {carregando
                        ? 'Atualizando...'
                        : 'Atualizar'}

                </button>

            </div>

            {ultimaConsulta && !erro && (

                <p>
                    Última consulta bem-sucedida: {
                        formatarData(ultimaConsulta)
                    }
                </p>
            )}

            {erro && (
                <div className="erro">{erro}</div>
            )}

            {carregando && <p>Carregando...</p>}

            <div className="painel tabela-container">

                <table>

                    <thead>

                        {cliente ? (

                            <tr>
                                <th>Data e hora</th>
                                <th>Profissional</th>
                                <th>Operação</th>
                                <th>Entidade</th>
                                <th>Modo</th>
                                <th>Resultado</th>
                                <th>Recebido em</th>
                            </tr>

                        ) : (

                            <tr>
                                <th>Data e hora</th>
                                <th>IP</th>
                                <th>Profissional</th>
                                <th>Método</th>
                                <th>Rota</th>
                                <th>Status</th>
                                <th>Tempo</th>
                            </tr>
                        )}

                    </thead>

                    <tbody>

                        {logs.map(item => (

                            <tr key={item.id}>

                                <td>
                                    {formatarData(item.data_hora)}
                                </td>

                                {cliente ? (

                                    <>
                                        <td>
                                            {item.profissional_id}
                                        </td>

                                        <td>{item.operacao}</td>

                                        <td>{item.entidade}</td>

                                        <td>
                                            <span className={
                                                item.modo === 'ONLINE'
                                                    ? 'status finalizado'
                                                    : 'status aberto'
                                            }>
                                                {item.modo}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={
                                                item.resultado === 'SUCESSO'
                                                    ? 'status finalizado'
                                                    : 'status aberto'
                                            }>
                                                {item.resultado}
                                            </span>
                                        </td>

                                        <td>
                                            {formatarData(
                                                item.recebido_em
                                            )}
                                        </td>
                                    </>

                                ) : (

                                    <>
                                        <td>{item.ip || '—'}</td>

                                        <td>
                                            {item.profissional_id || '—'}
                                        </td>

                                        <td>{item.metodo_http}</td>

                                        <td>{item.rota}</td>

                                        <td>
                                            <span className={
                                                item.status_http < 400
                                                    ? 'status finalizado'
                                                    : 'status aberto'
                                            }>
                                                {item.status_http}
                                            </span>
                                        </td>

                                        <td>
                                            {item.tempo_processamento_ms} ms
                                        </td>
                                    </>
                                )}

                            </tr>
                        ))}

                        {!carregando &&
                            !erro &&
                            logs.length === 0 && (

                            <tr>
                                <td colSpan={7}>
                                    Nenhum registro encontrado.
                                </td>
                            </tr>
                        )}

                    </tbody>

                </table>

                <Paginacao
                    pagina={pagina}
                    total={total}
                    onChange={numero => {

                        if (!carregando) {
                            setPagina(numero)
                        }
                    }}
                />

            </div>

        </section>
    )
}
