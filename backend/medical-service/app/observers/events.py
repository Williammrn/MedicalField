import logging

from abc import ABC, abstractmethod
from collections import defaultdict


logger = logging.getLogger("medicalfield.events")


class Observer(ABC):

    @abstractmethod
    def atualizar(self, evento):
        pass


class EventManager:

    def __init__(self):
        self.observers = defaultdict(list)

    def inscrever(self, evento, observer):
        self.observers[evento].append(observer)

    def notificar(self, evento):

        for observer in self.observers[evento]:

            try:
                observer.atualizar(evento)

            except Exception as exc:
                logger.error(
                    "Falha no observer: %s",
                    type(exc).__name__
                )


class LoggingObserver(Observer):

    def atualizar(self, evento):
        logger.info("Evento confirmado: %s", evento)


event_manager = EventManager()

observer = LoggingObserver()

for evento in (
    "ATENDIMENTO_CRIADO",
    "ATENDIMENTO_ATUALIZADO",
    "ATENDIMENTO_FINALIZADO",
    "CORRECAO_REGISTRADA"
):
    event_manager.inscrever(evento, observer)
