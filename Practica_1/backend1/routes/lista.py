from flask import Blueprint, request, jsonify
from db import get_connection

lista_bp = Blueprint("lista", __name__, url_prefix="/lista")

# AGREGAR PELÍCULA
@lista_bp.route("/agregar", methods=["POST"])
def agregar():
    data = request.json
    conn = get_connection()
    cur = conn.cursor()

    try:
        cur.execute("""
            INSERT INTO lista_reproduccion (id_usuario, id_pelicula)
            VALUES (%s, %s)
        """, (data["id_usuario"], data["id_pelicula"]))
        conn.commit()
        return jsonify({"mensaje": "Película agregada a la lista"})
    except:
        return jsonify({"error": "La película ya está en la lista"}), 400
    finally:
        cur.close()
        conn.close()


# VER MI LISTA
@lista_bp.route("/<int:id_usuario>", methods=["GET"])
def ver_lista(id_usuario):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT p.titulo, p.poster_url, p.url_contenido, l.fecha_agregado
        FROM lista_reproduccion l
        JOIN peliculas p ON l.id_pelicula = p.id_pelicula
        WHERE l.id_usuario = %s
        ORDER BY l.fecha_agregado DESC
    """, (id_usuario,))

    datos = cur.fetchall()
    cur.close()
    conn.close()

    return jsonify([
        {
            "titulo": d[0],
            "poster": d[1],
            "url": d[2],
            "fecha": d[3]
        } for d in datos
    ])
