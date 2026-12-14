import smtplib
import ssl

from email.message import EmailMessage

from app.config.settings import settings
from app.utils.errors import AppError


class EmailAdapter:

    def verificar_configuracao(self):

        if not all((
            settings.smtp_host,
            settings.smtp_user,
            settings.smtp_password.get_secret_value(),
            settings.smtp_from
        )):

            raise AppError(
                "SMTP nao configurado",
                503,
                "SMTP_UNAVAILABLE"
            )

        if not settings.smtp_starttls:
            raise AppError(
                "SMTP requer TLS",
                503,
                "SMTP_TLS_REQUIRED"
            )

    def enviar(self, destinatario, arquivo):

        self.verificar_configuracao()

        mensagem = EmailMessage()

        mensagem["Subject"] = "MedicalField - Atendimento"
        mensagem["From"] = settings.smtp_from
        mensagem["To"] = destinatario

        mensagem.set_content(
            "Segue em anexo o relatorio ficticio de "
            "atendimento do projeto MedicalField."
        )

        mensagem.add_attachment(
            arquivo.read_bytes(),
            maintype="application",
            subtype="pdf",
            filename="atendimento.pdf"
        )

        with smtplib.SMTP(
            settings.smtp_host,
            settings.smtp_port,
            timeout=settings.smtp_timeout
        ) as servidor:

            servidor.starttls(
                context=ssl.create_default_context()
            )

            servidor.login(
                settings.smtp_user,
                settings.smtp_password.get_secret_value()
            )

            servidor.send_message(mensagem)
