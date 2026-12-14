import { useEffect, useState } from 'react'

export default function Sincronizacao() {

    const [status, setStatus] = useState(null)
    const [erro, setErro] = useState('')
    const [mensagem, setMensagem] = useState('')
    const [executando, setExecutando] = useState(false)

    async function carregar() {

        try {

            const resultado =
                await window.medicalfield.sync.status()

            setStatus(resultado)

        } catch {

            setErro(
                'Não foi possível consultar a sincronização.'
            )
        }
    }

    async function sincronizar() {

        if (executando) return

        setExecutando(true)
        setErro('')
        setMensagem('')

        try {

            const resultado =
                await window.medicalfield.sync.executar()

            if (resultado.sucesso) {

                setMensagem(
                    `${resultado.enviados} operações enviadas. ` +
                    `${resultado.medicamentos} medicamentos consultados.`
                )

            } else {

                setErro(resultado.mensagem)
            }

        } catch {

            setErro('Não foi possível sincronizar.')

        } finally {

            await carregar()

            setExecutando(false)
        }
    }

    useEffect(() => {

        carregar()

        const timer = setInterval(
            carregar,
            5000
        )

        return () => clearInterval(timer)

    }, [])

    const indicadores = [

        ['Pendentes', status?.pendentes],

        ['Sincronizados', status?.sincronizados],

        ['Erros', status?.erros],

        ['Conflitos', status?.conflitos]
    ]

    return (

        <section className="pagina">

            <h1>Sincronização</h1>

            <p>
                Gerencie a comunicação com o servidor central.
            </p>

            <div className="paciente-card">

                <label>Modo de funcionamento</label>

                <h2>{status?.modo || '-'}</h2>

                <p>
                    {status?.executando
                        ? 'Sincronização em andamento'
                        : 'Aguardando operações'}
                </p>

            </div>

            <div className="sync-grid">

                {indicadores.map(([titulo, valor]) => (

                    <div className="sync-card" key={titulo}>

                        <p>{titulo}</p>

                        <h2>{valor ?? '-'}</h2>

                    </div>

                ))}

            </div>

            <p>

                Última execução concluída:{' '}

                {status?.ultimaSincronizacao
                    ? new Date(
                        status.ultimaSincronizacao
                    ).toLocaleString('pt-BR')
                    : 'Nenhuma nesta sessão'}

            </p>

            {mensagem && (

                <div className="mensagem-sucesso">
                    {mensagem}
                </div>

            )}

            {(erro || status?.ultimoErro) && (

                <div className="aviso" role="alert">
                    {erro || status.ultimoErro}
                </div>

            )}

            <div className="acoes">

                <button
                    className="secundario"
                    onClick={carregar}
                >
                    Atualizar status
                </button>

                <button
                    onClick={sincronizar}
                    disabled={
                        executando ||
                        status?.executando ||
                        status?.modo !== 'ONLINE'
                    }
                >

                    {executando || status?.executando
                        ? 'Sincronizando...'
                        : 'Sincronizar agora'}

                </button>

            </div>

            {status?.modo === 'OFFLINE' && (

                <div className="aviso">

                    Os registros permanecem armazenados
                    localmente até o retorno ao modo online.

                </div>

            )}

        </section>
    )
}
