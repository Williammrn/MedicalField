from abc import ABC, abstractmethod

from app.utils.errors import AppError


class TriagemStrategy(ABC):

    @abstractmethod
    def validar(self, classificacao):
        pass


class ManchesterStrategy(TriagemStrategy):

    def validar(self, classificacao):

        permitidas = {
            "VERMELHO", "LARANJA",
            "AMARELO", "VERDE", "AZUL"
        }

        if classificacao not in permitidas:
            raise AppError(
                "Classificacao Manchester invalida",
                400,
                "INVALID_TRIAGE"
            )


class StartStrategy(TriagemStrategy):

    def validar(self, classificacao):

        permitidas = {
            "VERMELHO", "AMARELO",
            "VERDE", "PRETO"
        }

        if classificacao not in permitidas:
            raise AppError(
                "Classificacao START invalida",
                400,
                "INVALID_TRIAGE"
            )
