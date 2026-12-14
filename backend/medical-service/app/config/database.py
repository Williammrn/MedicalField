from sqlalchemy import (
    create_engine,
    MetaData,
    text
)

from sqlalchemy.engine import URL

from sqlalchemy.orm import (
    DeclarativeBase,
    sessionmaker,
    Session
)

from typing import Generator

from app.config.settings import settings


DATABASE_URL = URL.create(
    drivername="postgresql+psycopg",
    username=settings.medical_db_user,
    password=settings.medical_db_password.get_secret_value(),
    host=settings.medical_db_host,
    port=settings.medical_db_port,
    database=settings.medical_db_name
)


engine = create_engine(
    DATABASE_URL,

    echo=False,

    pool_size=5,

    max_overflow=5,

    pool_pre_ping=True,

    pool_recycle=1800,

    pool_timeout=30,

    connect_args={
        "connect_timeout": 5,
        "options": "-c timezone=UTC"
    }
)


class Base(DeclarativeBase):

    metadata = MetaData(
        schema=settings.medical_db_schema
    )


SessionLocal = sessionmaker(
    bind=engine,
    class_=Session,
    autoflush=False,
    expire_on_commit=False
)


def get_db() -> Generator[Session, None, None]:

    db = SessionLocal()

    try:
        yield db

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


def connect_database() -> None:

    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))


def disconnect_database() -> None:

    engine.dispose()
