import { useState } from 'react'

import {
    limparCPF,
    formatarCPF,
    validarCPF
} from '../utils/cpf'

export default function BuscaCPF({
    onBuscar,
    carregando = false
}) {

    const [cpf, setCpf] = useState('')
    const [erro, setErro] = useState('')

    function buscar(evento) {

        evento.preventDefault()

        if (!validarCPF(cpf)) {

            setErro('Informe um CPF válido')
            return
        }

        setErro('')

        onBuscar(limparCPF(cpf))
    }

    return (

        <form className="busca-cpf" onSubmit={buscar}>

            <label htmlFor="cpf-paciente">
                CPF do paciente
            </label>

            <div className="linha-busca">

                <input
                    id="cpf-paciente"
                    value={cpf}
                    placeholder="000.000.000-00"
                    inputMode="numeric"
                    maxLength={14}
                    onChange={e => {
                        setCpf(formatarCPF(e.target.value))
                        setErro('')
                    }}
                    required
                />

                <button
                    type="submit"
                    disabled={carregando}
                >
                    {carregando ? 'Buscando...' : 'Pesquisar'}
                </button>

            </div>

            {erro && (
                <div className="mensagem-erro" role="alert">
                    {erro}
                </div>
            )}

        </form>
    )
}
