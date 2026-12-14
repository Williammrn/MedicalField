class AppError(Exception):

    def __init__(
        self,
        mensagem,
        status_code=400,
        codigo="BUSINESS_ERROR"
    ):

        super().__init__(mensagem)

        self.mensagem = mensagem
        self.status_code = status_code
        self.codigo = codigo
