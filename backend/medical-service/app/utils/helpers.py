import hashlib
import json
import math

from app.utils.errors import AppError


def exigir_registro(registro, mensagem):

    if registro is None:
        raise AppError(
            mensagem,
            404,
            "NOT_FOUND"
        )

    return registro


def resposta_paginada(dados, total, page, limit):

    return {
        "dados": dados,
        "paginacao": {
            "pagina": page,
            "limite": limit,
            "total_registros": total,
            "total_paginas": math.ceil(total / limit)
        }
    }


def gerar_hash(dados):

    conteudo = json.dumps(
        dados,
        sort_keys=True,
        ensure_ascii=False,
        separators=(",", ":"),
        allow_nan=False
    )

    return hashlib.sha256(
        conteudo.encode("utf-8")
    ).hexdigest()
