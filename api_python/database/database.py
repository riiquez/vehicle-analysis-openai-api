"""
Módulo de conexão com o banco de dados MySQL
"""
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

def get_db_connection():
    """Cria e retorna uma conexão com o banco de dados"""
    host = os.getenv('DB_HOST')
    user = os.getenv('DB_USER')
    password = os.getenv('DB_PASSWORD')
    database = os.getenv('DB_NAME')
    if not all([host, user, password, database]):
        raise ValueError(
            "Configure as variáveis de ambiente: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME. "
            "Veja api_python/.env.example"
        )
    try:
        connection = pymysql.connect(
            host=host,
            user=user,
            password=password,
            database=database,
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor,
            autocommit=False
        )
        return connection
    except Exception as e:
        print(f"Erro ao conectar ao banco de dados: {e}")
        raise

def check_email_exists(email):
    """Verifica se o email já existe no banco de dados"""
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = "SELECT id FROM users WHERE email = %s"
            cursor.execute(sql, (email,))
            result = cursor.fetchone()
            return result is not None
    finally:
        connection.close()

def check_cpf_exists(cpf):
    """Verifica se o CPF já existe no banco de dados"""
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = "SELECT id FROM users WHERE cpf = %s"
            cursor.execute(sql, (cpf,))
            result = cursor.fetchone()
            return result is not None
    finally:
        connection.close()

def create_user(user_id, nome, email, cpf, senha_hash):
    """Cria um novo usuário no banco de dados"""
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = """
                INSERT INTO users (id, nome, email, cpf, senha)
                VALUES (%s, %s, %s, %s, %s)
            """
            cursor.execute(sql, (user_id, nome, email, cpf, senha_hash))
            connection.commit()
            return True
    except Exception as e:
        connection.rollback()
        print(f"Erro ao criar usuário: {e}")
        raise
    finally:
        connection.close()

def get_user_by_email(email):
    """Busca um usuário pelo email"""
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = "SELECT id, nome, email, cpf, senha, active FROM users WHERE email = %s"
            cursor.execute(sql, (email,))
            return cursor.fetchone()
    finally:
        connection.close()

def update_user_active(email, active=True):
    """Atualiza o campo active de um usuário pelo email"""
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = "UPDATE users SET active = %s WHERE email = %s"
            cursor.execute(sql, (active, email))
            connection.commit()
            return cursor.rowcount > 0  # Retorna True se atualizou algum registro
    except Exception as e:
        connection.rollback()
        print(f"Erro ao atualizar active do usuário: {e}")
        raise
    finally:
        connection.close()
