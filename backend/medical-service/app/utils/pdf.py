from xml.sax.saxutils import escape

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer
)


def gerar_pdf(
    arquivo, pessoa, atendimento,
    medicamentos, procedimentos
):

    pdf = SimpleDocTemplate(
        str(arquivo),
        pagesize=A4,
        title="MedicalField - Atendimento"
    )

    estilos = getSampleStyleSheet()
    elementos = []

    def titulo(texto):
        elementos.append(
            Paragraph(escape(texto), estilos["Heading2"])
        )

    def campo(nome, valor):

        valor = "Nao informado" if valor is None else str(valor)

        elementos.append(
            Paragraph(
                f"<b>{escape(nome)}:</b> {escape(valor)}",
                estilos["Normal"]
            )
        )

        elementos.append(Spacer(1, 5))

    elementos.append(
        Paragraph("MedicalField", estilos["Title"])
    )

    elementos.append(
        Paragraph(
            "Relatorio de atendimento - Demonstracao academica",
            estilos["Normal"]
        )
    )

    titulo("Dados do paciente")

    campo("Nome", pessoa.get("nome"))
    campo("CPF", pessoa.get("cpf"))
    campo("Nascimento", pessoa.get("data_nascimento"))

    titulo("Atendimento")

    campo("Identificador", atendimento.id)
    campo("Profissional", atendimento.profissional_id)
    campo("Equipe", atendimento.equipe)
    campo("Local", atendimento.local_ocorrencia)
    campo("Inicio", atendimento.data_hora_inicio)
    campo("Fim", atendimento.data_hora_fim)
    campo("Status", atendimento.status)

    titulo("Sinais vitais registrados")

    campo("Pressao sistolica", atendimento.pressao_sistolica)
    campo("Pressao diastolica", atendimento.pressao_diastolica)
    campo("Frequencia cardiaca", atendimento.frequencia_cardiaca)
    campo("Frequencia respiratoria", atendimento.frequencia_respiratoria)
    campo("Saturacao", atendimento.saturacao)
    campo("Temperatura", atendimento.temperatura)

    titulo("Glasgow e triagem")

    campo("Ocular", atendimento.glasgow_ocular)
    campo("Verbal", atendimento.glasgow_verbal)
    campo("Motor", atendimento.glasgow_motor)
    campo("Total", atendimento.glasgow_total)
    campo("Protocolo", atendimento.protocolo_triagem)
    campo("Classificacao", atendimento.classificacao_triagem)

    titulo("Medicamentos registrados")

    if not medicamentos:
        campo("Medicamentos", "Nenhum registro")

    for registro, nome in medicamentos:

        campo("Medicamento", nome)
        campo("Dose registrada", registro.dose)
        campo("Unidade", registro.unidade)
        campo("Via", registro.via_administracao)
        campo("Horario", registro.data_hora)
        campo("Observacoes", registro.observacoes)

        elementos.append(Spacer(1, 8))

    titulo("Procedimentos registrados")

    if not procedimentos:
        campo("Procedimentos", "Nenhum registro")

    for procedimento in procedimentos:

        campo("Descricao", procedimento.descricao)
        campo("Horario", procedimento.data_hora)
        campo("Observacoes", procedimento.observacoes)

    titulo("Encerramento")

    campo("Observacoes", atendimento.observacoes)
    campo("Destino", atendimento.destino_paciente)
    campo("Hospital", atendimento.hospital_destino)

    pdf.build(elementos)
