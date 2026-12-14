from app.factories.triagem_factory import obter_factory
from app.utils.errors import AppError


def validar_atendimento(dados):

    protocolo = dados.get("protocolo_triagem")
    classificacao = dados.get("classificacao_triagem")
    data_triagem = dados.get("data_hora_triagem")

    if any(c is not None for c in (
        protocolo,
        classificacao,
        data_triagem
    )):

        if not protocolo or not classificacao:
            raise AppError(
                "Registro de triagem incompleto",
                400,
                "INCOMPLETE_TRIAGE"
            )

        strategy = obter_factory(protocolo).criar()

        strategy.validar(classificacao)
