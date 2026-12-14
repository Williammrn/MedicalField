from app.models import AuditLog

from app.repositories import (
    AuditLogRepository,
    ClientAuditLogRepository
)

from app.security.permissions import (
    exigir_admin,
    exigir_dispositivo
)

from app.utils.helpers import (
    resposta_paginada,
    gerar_hash
)

from app.utils.errors import AppError


class AuditLogService:

    def __init__(self, db):

        self.repository = AuditLogRepository(db)

    def registrar(self, dados):

        return self.repository.criar(dados)

    def listar(self, filtros, identidade):

        exigir_admin(identidade)

        condicoes = self.repository.montar_filtros(
            filtros
        )

        dados = self.repository.listar(
            limit=filtros.limit,
            offset=filtros.offset,
            filtros=condicoes,
            ordem=(
                AuditLog.data_hora.desc(),
                AuditLog.id.desc()
            )
        )

        total = self.repository.contar(condicoes)

        return resposta_paginada(
            dados, total,
            filtros.page, filtros.limit
        )


class ClientAuditLogService:

    def __init__(self, db):

        self.repository = ClientAuditLogRepository(db)

    def registrar(self, dados, identidade):

        exigir_dispositivo(identidade)

        valores = dados.model_dump()

        valores["profissional_id"] = identidade.profissional_id

        valores["dispositivo_id"] = identidade.dispositivo_id

        hash_dados = dados.model_dump(mode="json")

        hash_dados["profissional_id"] = str(
            identidade.profissional_id
        )

        hash_dados["dispositivo_id"] = str(
            identidade.dispositivo_id
        )

        valores["hash_requisicao"] = gerar_hash(
            hash_dados
        )

        criado = self.repository.inserir_se_ausente(
            valores
        )

        if not criado:

            existente = self.repository.buscar_por_id(
                dados.id
            )

            if (
                existente is None or
                existente.profissional_id !=
                    identidade.profissional_id or
                existente.dispositivo_id !=
                    identidade.dispositivo_id
            ):
                raise AppError(
                    "Registro nao autorizado",
                    403,
                    "LOG_FORBIDDEN"
                )

            if (
                existente.hash_requisicao !=
                valores["hash_requisicao"]
            ):
                raise AppError(
                    "UUID reutilizado com dados diferentes",
                    409,
                    "LOG_CONFLICT"
                )

        return {
            "id": dados.id,
            "status": (
                "REGISTRADO" if criado
                else "JA_REGISTRADO"
            ),
            "repetido": not criado
        }


    def listar(self, filtros, identidade):

        exigir_admin(identidade)

        from app.models import ClientAuditLog

        dados = self.repository.listar(
            limit=filtros.limit,
            offset=filtros.offset,
            filtros=[],
            ordem=(
                ClientAuditLog.data_hora.desc(),
                ClientAuditLog.id.desc()
            )
        )

        total = self.repository.contar([])

        return resposta_paginada(
            dados,
            total,
            filtros.page,
            filtros.limit
        )
