from flask import Blueprint, jsonify
from db import get_connection

peliculas_bp = Blueprint("peliculas", __name__, url_prefix="/peliculas")

@peliculas_bp.route("/", methods=["GET"])
def listar_peliculas():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT id_pelicula, titulo, director, anio_estreno,
               poster_url, url_contenido, estado
        FROM peliculas
        ORDER BY anio_estreno DESC
    """)

    peliculas = cur.fetchall()
    cur.close()
    conn.close()

    resultado = []
    for p in peliculas:
        resultado.append({
            "id": p[0],
            "titulo": p[1],
            "director": p[2],
            "anio": p[3],
            "poster": p[4],
            "url": p[5],
            "estado": p[6]
        })

    return jsonify(resultado)
