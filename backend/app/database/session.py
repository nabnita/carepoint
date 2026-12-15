"""Database engine and session management."""

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings

engine_kwargs: dict = {"pool_pre_ping": True, "future": True}
if settings.database_url.startswith("postgresql"):
    # Disable server-side prepared statements so the app works through a
    # connection pooler (e.g. Neon's PgBouncer endpoint) as well as a direct
    # connection. Needed for serverless deployments such as Vercel.
    engine_kwargs["connect_args"] = {"prepare_threshold": None}
    # Recycle idle connections before the database / pooler drops them.
    engine_kwargs["pool_recycle"] = 300

engine = create_engine(settings.database_url, **engine_kwargs)

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
