from sqlalchemy import text
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Publicacion, EtiquetaPublicacion, Comentario
from sqlalchemy import text

publicaciones_bp = Blueprint('publicaciones', __name__)

@publicaciones_bp.route('/publicaciones', methods=['GET'])
def obtener_publicaciones():
    usuario_id = request.args.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'usuario_id es requerido'}), 400

    # Obtener publicaciones propias y de amigos
    query = db.session.execute(
    text('''
        SELECT p.publicacion_id, p.usuario_id, p.imagen_url, p.descripcion, p.fecha_publicacion
        FROM publicaciones p
        WHERE p.usuario_id = :usuario_id
        OR p.usuario_id IN (
            SELECT amigo_id FROM amigos WHERE usuario_id = :usuario_id
        )
        ORDER BY p.fecha_publicacion DESC
    '''), {'usuario_id': usuario_id})
    publicaciones = [dict(row._mapping) for row in query]
    return jsonify(publicaciones)

@publicaciones_bp.route('/publicaciones', methods=['POST'])
def crear_publicacion():
    data = request.json
    usuario_id = data.get('usuario_id')
    imagen_url = data.get('imagen_url')
    descripcion = data.get('descripcion')
    etiquetas = data.get('etiquetas', [])
    if not usuario_id or not imagen_url:
        return jsonify({'error': 'usuario_id e imagen_url son obligatorios'}), 400
    publicacion = Publicacion(
        usuario_id=usuario_id,
        imagen_url=imagen_url,
        descripcion=descripcion
    )
    db.session.add(publicacion)
    db.session.commit()
    # Guardar etiquetas si existen
    for etiqueta in etiquetas:
        db.session.add(EtiquetaPublicacion(publicacion_id=publicacion.publicacion_id, etiqueta=etiqueta))
    db.session.commit()
    return jsonify({'message': 'Publicación creada', 'publicacion_id': publicacion.publicacion_id}), 201

@publicaciones_bp.route('/publicaciones/<int:publicacion_id>/comentarios', methods=['POST'])
def comentar_publicacion(publicacion_id):
    data = request.json
    usuario_id = data.get('usuario_id')
    contenido = data.get('contenido')
    if not usuario_id or not contenido:
        return jsonify({'error': 'usuario_id y contenido son obligatorios'}), 400
    comentario = Comentario(
        publicacion_id=publicacion_id,
        usuario_id=usuario_id,
        contenido=contenido
    )
    db.session.add(comentario)
    db.session.commit()
    return jsonify({'message': 'Comentario agregado'}), 201

@publicaciones_bp.route('/publicaciones/filtrar', methods=['GET'])
def filtrar_publicaciones():
    etiqueta = request.args.get('etiqueta')
    if not etiqueta:
        return jsonify({'error': 'etiqueta es requerida'}), 400
    query = db.session.execute(
        text('''
            SELECT p.publicacion_id, p.usuario_id, p.imagen_url, p.descripcion, p.fecha_publicacion
            FROM publicaciones p
            JOIN etiquetas_publicacion e ON p.publicacion_id = e.publicacion_id
            WHERE e.etiqueta = :etiqueta
            ORDER BY p.fecha_publicacion DESC
        '''), {'etiqueta': etiqueta}
    )
    publicaciones = [dict(row._mapping) for row in query]
    return jsonify(publicaciones)
