# backend1/routes/lista.py - Versión corregida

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



# backend1/routes/lista.py - Agregar este endpoint

@lista_bp.route("/eliminar", methods=["DELETE"])
def eliminar():
    data = request.json
    conn = get_connection()
    cur = conn.cursor()

    try:
        # Verificar si la película existe en la lista del usuario
        cur.execute("""
            SELECT id_lista FROM lista_reproduccion
            WHERE id_usuario = %s AND id_pelicula = %s
        """, (data["id_usuario"], data["id_pelicula"]))
        
        if not cur.fetchone():
            return jsonify({"error": "La película no está en tu lista"}), 404

        # Eliminar la película de la lista
        cur.execute("""
            DELETE FROM lista_reproduccion
            WHERE id_usuario = %s AND id_pelicula = %s
        """, (data["id_usuario"], data["id_pelicula"]))
        
        conn.commit()
        
        return jsonify({"mensaje": "Película eliminada de la lista correctamente"})
        
    except Exception as e:
        print("Error al eliminar:", str(e))
        return jsonify({"error": "Error al eliminar la película"}), 400
    finally:
        cur.close()
        conn.close()

# VER MI LISTA - VERSIÓN CORREGIDA
@lista_bp.route("/<int:id_usuario>", methods=["GET"])
def ver_lista(id_usuario):
    conn = get_connection()
    cur = conn.cursor()

    # ✅ AGREGAR director y anio_estreno a la consulta
    cur.execute("""
        SELECT 
            p.id_pelicula,
            p.titulo, 
            p.director, 
            p.anio_estreno,
            p.poster_url, 
            p.url_contenido,
            l.fecha_agregado
        FROM lista_reproduccion l
        JOIN peliculas p ON l.id_pelicula = p.id_pelicula
        WHERE l.id_usuario = %s
        ORDER BY l.fecha_agregado DESC
    """, (id_usuario,))

    datos = cur.fetchall()
    cur.close()
    conn.close()

    # ✅ Devolver TODOS los campos
    return jsonify([
        {
            "id_pelicula": d[0],
            "titulo": d[1],
            "director": d[2],
            "anio": d[3],
            "poster": d[4],
            "url": d[5],
            "fecha": d[6]
        } for d in datos
    ])