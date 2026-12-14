import uvicorn

from app.config.settings import settings


def main():

    uvicorn.run(

        "app.main:app",

        host=settings.medical_host,

        port=settings.medical_port,

        reload=False,

        workers=1,

        access_log=False,

        proxy_headers=False,

        log_level="info"
    )


if __name__ == "__main__":

    main()
