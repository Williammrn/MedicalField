from app.utils.errors import AppError


def exigir_admin(identidade):

    if identidade.perfil != "ADMIN":
        raise AppError(
            "Acesso administrativo obrigatorio",
            403,
            "ACCESS_DENIED"
        )


def exigir_dispositivo(identidade):

    if identidade.dispositivo_id is None:
        raise AppError(
            "Dispositivo autenticado obrigatorio",
            403,
            "DEVICE_REQUIRED"
        )


def autorizar_atendimento(atendimento, identidade):

    if identidade.perfil == "ADMIN":
        return

    if (
        atendimento.profissional_id
        != identidade.profissional_id
    ):
        raise AppError(
            "Acesso ao atendimento nao autorizado",
            403,
            "ACCESS_DENIED"
        )


def exigir_socorrista(identidade):

    if identidade.perfil != "SOCORRISTA":
        raise AppError(
            "Operacao exclusiva do socorrista",
            403,
            "ACCESS_DENIED"
        )

    exigir_dispositivo(identidade)
