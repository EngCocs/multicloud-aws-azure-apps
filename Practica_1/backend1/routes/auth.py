from flask import Blueprint, request, jsonify
import hashlib
from db import get_connection

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")

# REGISTRO
@auth_bp.route("/registro", methods=["POST"])
def registro():
    data = request.json
    password_md5 = hashlib.md5(data["password"].encode()).hexdigest()

    conn = get_connection()
    cur = conn.cursor()

    try:
        cur.execute("""
            INSERT INTO usuarios (correo, nombre_completo, password_md5, foto_perfil_url)
            VALUES (%s, %s, %s, %s)
        """, (
            data["correo"],
            data["nombre"],
            password_md5,
            data.get("foto_url")
        ))
        conn.commit()
        return jsonify({"mensaje": "Usuario registrado correctamente"}), 201
    except Exception as e:
        return jsonify({"error": "Correo ya registrado"}), 400
    finally:
        cur.close()
        conn.close()


# LOGIN
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json
    password_md5 = hashlib.md5(data["password"].encode()).hexdigest()

    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT id_usuario, nombre_completo
        FROM usuarios
        WHERE correo = %s AND password_md5 = %s
    """, (data["correo"], password_md5))

    user = cur.fetchone()
    cur.close()
    conn.close()

    if user:
        return jsonify({
            "id_usuario": user[0],
            "nombre": user[1]
        })
    else:
        return jsonify({"error": "Credenciales inválidas"}), 401
