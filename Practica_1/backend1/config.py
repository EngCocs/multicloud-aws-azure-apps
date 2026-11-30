import os
# aca colocar las credenciales de postgres
DB_CONFIG = {
    "dbname": os.getenv("DB_NAME", "postgres"),
    "user": os.getenv("DB_USER", "postgres"),
    "password": os.getenv("DB_PASSWORD", "CHANGE_ME_DB_PASSWORD"),
    "host": os.getenv("DB_HOST", "CHANGE_ME_DB_HOST"),
    "port": os.getenv("DB_PORT", "5432")
}
