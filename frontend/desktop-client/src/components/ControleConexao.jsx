import { useEffect, useState } from 'react'

export default function ControleConexao({
    onAlterar
}) {

    const [modo, setModo] = useState(null)
    const [alterando, setAlterando] = useState(false)
    const [erro, setErro] = useState('')

    useEffect(() => {

        window.medicalfield.conexao.status()

            .then(resultado => setModo(resultado.modo))

            .catch(() => {
                setErro('Conexão indisponível')
            })

    }, [])

    async function alternar() {

        if (!modo || alterando) return

        setAlterando(true)
        setErro('')

        try {

            const novoModo =
                modo === 'ONLINE'
                    ? 'OFFLINE'
                    : 'ONLINE'

            const resultado =
                await window.medicalfield.conexao
                    .alterar(novoModo)

            setModo(resultado.modo)

            await onAlterar?.(resultado.modo)

        } catch {

            setErro('Não foi possível alterar o modo.')

        } finally {

            setAlterando(false)
        }
    }

    return (

        <div className="controle-conexao">

            <span className={
                modo === 'ONLINE'
                    ? 'modo-online'
                    : 'modo-offline'
            }>

                {modo || 'Carregando'}

            </span>

            <button
                type="button"
                disabled={!modo || alterando}
                onClick={alternar}
            >

                {modo === 'ONLINE'
                    ? 'Trabalhar offline'
                    : 'Trabalhar online'}

            </button>

            {erro && <small>{erro}</small>}

        </div>
    )
}
