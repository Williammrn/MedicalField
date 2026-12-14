from abc import ABC, abstractmethod

from app.strategies.triagem import (
    ManchesterStrategy,
    StartStrategy
)

from app.utils.errors import AppError


class TriagemFactory(ABC):

    @abstractmethod
    def criar(self):
        pass


class ManchesterFactory(TriagemFactory):

    def criar(self):
        return ManchesterStrategy()


class StartFactory(TriagemFactory):

    def criar(self):
        return StartStrategy()


def obter_factory(protocolo):

    factories = {
        "MANCHESTER": ManchesterFactory,
        "START": StartFactory
    }

    factory = factories.get(protocolo)

    if factory is None:
        raise AppError(
            "Protocolo invalido",
            400,
            "INVALID_PROTOCOL"
        )

    return factory()
