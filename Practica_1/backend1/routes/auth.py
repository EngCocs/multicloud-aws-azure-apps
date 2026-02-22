from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from s3_utils import upload_profile_image
import hashlib
from db import get_connection

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")

# EDITAR PERFIL
@auth_bp.route("/editar-perfil", methods=["POST"])
def editar_perfil():
    if request.content_type.startswith('multipart/form-data'):
        data = request.form
        file = request.files.get('foto')
    else:
        data = request.json
        file = None

    correo = data.get("correo")
    nombre = data.get("nombre")
    password = data.get("password")
    if not correo or not password:
        return jsonify({"error": "Correo y contraseña son obligatorios"}), 400

    password_md5 = hashlib.md5(password.encode()).hexdigest()

    # Validar usuario y contraseña
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT id_usuario FROM usuarios WHERE correo = %s AND password_md5 = %s
    """, (correo, password_md5))
    user = cur.fetchone()
    if not user:
        cur.close()
        conn.close()
        return jsonify({"error": "Contraseña incorrecta"}), 401

    foto_url = None
    if file:
        from s3_utils import upload_profile_image
        from werkzeug.utils import secure_filename
        filename = secure_filename(file.filename)
        try:
            foto_url = upload_profile_image(file, filename)
        except Exception as e:
            cur.close()
            conn.close()
            return jsonify({"error": f"Error al subir imagen: {str(e)}"}), 500

    # Actualizar nombre y/o foto
    try:
        if nombre and foto_url:
            cur.execute("""
                UPDATE usuarios SET nombre_completo = %s, foto_perfil_url = %s WHERE correo = %s
            """, (nombre, foto_url, correo))
        elif nombre:
            cur.execute("""
                UPDATE usuarios SET nombre_completo = %s WHERE correo = %s
            """, (nombre, correo))
        elif foto_url:
            cur.execute("""
                UPDATE usuarios SET foto_perfil_url = %s WHERE correo = %s
            """, (foto_url, correo))
        else:
            cur.close()
            conn.close()
            return jsonify({"error": "No hay cambios para guardar"}), 400
        conn.commit()
        return jsonify({"mensaje": "Perfil actualizado correctamente"})
    except Exception as e:
        return jsonify({"error": f"Error al actualizar perfil: {str(e)}"}), 500
    finally:
        cur.close()
        conn.close()


# REGISTRO

# Ahora acepta multipart/form-data para recibir la imagen
@auth_bp.route("/registro", methods=["POST"])
def registro():
    if request.content_type.startswith('multipart/form-data'):
        data = request.form
        file = request.files.get('foto')
    else:
        data = request.json
        file = None

    password_md5 = hashlib.md5(data["password"].encode()).hexdigest()

    foto_url = None
    if file:
        filename = secure_filename(file.filename)
        try:
            foto_url = upload_profile_image(file, filename)
        except Exception as e:
            return jsonify({"error": f"Error al subir imagen: {str(e)}"}), 500
    else:
        foto_url = data.get("foto_url")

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
            foto_url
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
        SELECT id_usuario, nombre_completo, foto_perfil_url
        FROM usuarios
        WHERE correo = %s AND password_md5 = %s
    """, (data["correo"], password_md5))

    user = cur.fetchone()
    cur.close()
    conn.close()

    if user:
        return jsonify({
            "id_usuario": user[0],
            "nombre": user[1],
            "foto_perfil_url": user[2]
        })
    else:
        return jsonify({"error": "Credenciales inválidas"}), 401
