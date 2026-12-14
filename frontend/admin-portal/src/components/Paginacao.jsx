export default function Paginacao({
    pagina,
    total,
    onChange
}) {

    return (

        <div className="paginacao">

            <button
                disabled={pagina <= 1}
                onClick={() => onChange(pagina - 1)}
            >
                Anterior
            </button>

            <span>
                Página {pagina} de {Math.max(1, total)}
            </span>

            <button
                disabled={pagina >= total}
                onClick={() => onChange(pagina + 1)}
            >
                Próxima
            </button>

        </div>
    )
}
