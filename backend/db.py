import os
from pathlib import Path
from dotenv import load_dotenv
from mysql.connector import pooling

load_dotenv(Path(__file__).resolve().parent / ".env")

_pool = None


def get_pool():
    global _pool
    if _pool is None:
        _pool = pooling.MySQLConnectionPool(
            pool_name="autohub_pool",
            pool_size=10,
            host=os.getenv("DB_HOST", "127.0.0.1"),
            port=int(os.getenv("DB_PORT", "3306")),
            user=os.getenv("DB_USER", "root"),
            password=os.getenv("DB_PASSWORD", ""),
            database=os.getenv("DB_NAME", "autohub_db"),
        )
    return _pool


def get_connection():
    return get_pool().get_connection()
