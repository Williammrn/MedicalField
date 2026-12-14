from sqlalchemy.exc import IntegrityError
from pydantic import ValidationError

from app.repositories import (
    IdempotencyRepository,
    EventoSincronizacaoRepository
)

from app.models import (
    Atendimento,
    Prontuario,
    MedicamentoAdministrado,
    Procedimento,
    Correcao
)

from app.schemas import (
    ProntuarioCreate,
    ProntuarioResponse,
    AtendimentoCreate,
    AtendimentoUpdate,
    AtendimentoFinalizar,
    AtendimentoResponse,
    MedicamentoAdministradoCreate,
    MedicamentoAdministradoResponse,
    ProcedimentoCreate,
    ProcedimentoResponse,
    CorrecaoCreate,
    CorrecaoResponse
)

from app.services.prontuario import ProntuarioService
from app.services.atendimento import AtendimentoService
from app.services.medicamento import MedicamentoService
from app.services.procedimento import ProcedimentoService
from app.services.correcao import CorrecaoService

from app.security.permissions import exigir_socorrista
from app.utils.transaction import transaction
from app.utils.helpers import gerar_hash
from app.utils.errors import AppError


class SyncService:

    def __init__(self, db):

        self.db = db

        self.idempotency = IdempotencyRepository(db)
        self.eventos = EventoSincronizacaoRepository(db)

        self.prontuarios = ProntuarioService(db)
        self.atendimentos = AtendimentoService(db)
        self.medicamentos = MedicamentoService(db)
        self.procedimentos = ProcedimentoService(db)
        self.correcoes = CorrecaoService(db)

    def serializar(self, schema, registro):

        return schema.model_validate(
            registro
        ).model_dump(mode="json")

    def executar(self, operacao, identidade, token):

        entidade = operacao.entidade
        tipo = operacao.operacao
        dados = dict(operacao.dados)

        if tipo == "INSERT":
            dados["id"] = operacao.entidade_id

        if entidade == "prontuario" and tipo == "INSERT":

            registro, criado = self.prontuarios.criar(
                ProntuarioCreate.model_validate(dados),
                token
            )

            return {
                "id_local": str(operacao.entidade_id),
                "id_servidor": str(registro.id),
                "registro": self.serializar(
                    ProntuarioResponse, registro
                )
            }, 201 if criado else 200

        if entidade == "atendimento":

            if tipo == "INSERT":

                registro = self.atendimentos.criar(
                    AtendimentoCreate.model_validate(dados),
                    identidade
                )

            elif tipo == "UPDATE":

                registro = self.atendimentos.atualizar(
                    operacao.entidade_id,
                    AtendimentoUpdate.model_validate(dados),
                    identidade
                )

            elif tipo == "FINALIZACAO":

                registro = self.atendimentos.finalizar(
                    operacao.entidade_id,
                    AtendimentoFinalizar.model_validate(dados),
                    identidade
                )

            else:
                raise AppError("Operacao invalida")

            return self.serializar(
                AtendimentoResponse, registro
            ), 201 if tipo == "INSERT" else 200

        if entidade == "medicamento_administrado" and tipo == "INSERT":

            registro = self.medicamentos.registrar(
                operacao.atendimento_id,
                MedicamentoAdministradoCreate.model_validate(dados),
                identidade
            )

            return self.serializar(
                MedicamentoAdministradoResponse, registro
            ), 201

        if entidade == "procedimento" and tipo == "INSERT":

            registro = self.procedimentos.registrar(
                operacao.atendimento_id,
                ProcedimentoCreate.model_validate(dados),
                identidade
            )

            return self.serializar(
                ProcedimentoResponse, registro
            ), 201

        if entidade == "correcao" and tipo == "INSERT":

            registro = self.correcoes.registrar(
                operacao.atendimento_id,
                CorrecaoCreate.model_validate(dados),
                identidade
            )

            return self.serializar(
                CorrecaoResponse, registro
            ), 201

        raise AppError(
            "Operacao nao suportada",
            400,
            "INVALID_OPERATION"
        )

    def processar(self, operacao, identidade, token):

        chave = operacao.chave_operacao

        hash_requisicao = gerar_hash(
            operacao.model_dump(mode="json")
        )

        with transaction(self.db):

            reservado = self.idempotency.reservar({
                "chave_operacao": chave,
                "profissional_id": identidade.profissional_id,
                "dispositivo_id": identidade.dispositivo_id,
                "hash_requisicao": hash_requisicao
            })

            if not reservado:

                anterior = self.idempotency.buscar_com_bloqueio(
                    chave
                )

                if (
                    anterior.profissional_id != identidade.profissional_id
                    or anterior.dispositivo_id != identidade.dispositivo_id
                ):
                    raise AppError(
                        "Operacao nao autorizada",
                        403,
                        "OPERATION_FORBIDDEN"
                    )

                if anterior.hash_requisicao != hash_requisicao:

                    raise AppError(
                        "Chave utilizada com dados diferentes",
                        409,
                        "IDEMPOTENCY_CONFLICT"
                    )

                if anterior.status != "CONCLUIDO":

                    raise AppError(
                        "Operacao ainda em processamento",
                        409,
                        "OPERATION_PENDING"
                    )

                return {
                    "chave_operacao": chave,
                    "status_http": anterior.status_http,
                    "repetida": True,
                    "resposta": anterior.resposta
                }

            resposta, status = self.executar(
                operacao, identidade, token
            )

            concluido = self.idempotency.concluir(
                chave, resposta, status
            )

            if not concluido:
                raise AppError(
                    "Falha ao concluir operacao",
                    500,
                    "SYNC_ERROR"
                )

            return {
                "chave_operacao": chave,
                "status_http": status,
                "repetida": False,
                "resposta": resposta
            }

    def push(self, dados, identidade, token):

        exigir_socorrista(identidade)

        resultados = []

        for operacao in dados.operacoes:

            try:

                resultado = self.processar(
                    operacao, identidade, token
                )

            except AppError as exc:

                resultado = {
                    "chave_operacao": operacao.chave_operacao,
                    "status_http": exc.status_code,
                    "repetida": False,
                    "resposta": {
                        "codigo": exc.codigo,
                        "mensagem": exc.mensagem
                    }
                }

            except (IntegrityError, ValidationError):

                resultado = {
                    "chave_operacao": operacao.chave_operacao,
                    "status_http": 409,
                    "repetida": False,
                    "resposta": {
                        "codigo": "SYNC_CONFLICT",
                        "mensagem": "Registro invalido ou conflitante"
                    }
                }

            resultados.append(resultado)

        sucessos = sum(
            200 <= r["status_http"] < 300
            for r in resultados
        )

        return {
            "total": len(resultados),
            "sucessos": sucessos,
            "falhas": len(resultados) - sucessos,
            "resultados": resultados
        }

    def evento_autorizado(self, evento, identidade):

        entidade = evento.entidade
        id = evento.entidade_id

        if entidade == "medicamento":
            return True

        if entidade == "prontuario":

            return self.db.query(Atendimento).filter(
                Atendimento.prontuario_id == id,
                Atendimento.profissional_id ==
                    identidade.profissional_id
            ).first() is not None

        if entidade == "atendimento":

            atendimento = self.db.get(Atendimento, id)

        else:

            modelos = {
                "medicamento_administrado": MedicamentoAdministrado,
                "procedimento": Procedimento,
                "correcao": Correcao
            }

            modelo = modelos.get(entidade)

            if modelo is None:
                return False

            registro = self.db.get(modelo, id)

            if registro is None:
                return False

            atendimento = self.db.get(
                Atendimento,
                registro.atendimento_id
            )

        return (
            atendimento is not None
            and atendimento.profissional_id ==
                identidade.profissional_id
        )

    def pull(self, dados, identidade):

        exigir_socorrista(identidade)

        registros = self.eventos.buscar_apos_cursor(
            dados.cursor,
            dados.limit + 1
        )

        possui_mais = len(registros) > dados.limit

        registros = registros[:dados.limit]

        eventos = []

        for evento in registros:

            if not self.evento_autorizado(evento, identidade):
                continue

            eventos.append({
                "sequencia": str(evento.sequencia),
                "entidade": evento.entidade,
                "entidade_id": evento.entidade_id,
                "operacao": evento.operacao,
                "dados": evento.dados,
                "criado_em": evento.criado_em
            })

        proximo_cursor = (
            str(registros[-1].sequencia)
            if registros else dados.cursor
        )

        return {
            "cursor_anterior": dados.cursor,
            "proximo_cursor": proximo_cursor,
            "possui_mais": possui_mais,
            "total": len(eventos),
            "eventos": eventos
        }
