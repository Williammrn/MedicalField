from app.utils.transaction import transaction
from app.observers.events import event_manager


def executar_operacao(db, operacao, evento=None):

    with transaction(db):

        resultado = operacao()

    if evento:
        event_manager.notificar(evento)

    return resultado
