# app/modules/publicaciones.py
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Publicacion, Comentario, EtiquetaPublicacion
from sqlalchemy import text
from app.modules.rekognition_service import decode_base64_image, obtener_etiquetas, RekognitionServiceError

publicaciones_bp = Blueprint('publicaciones', __name__)

@publicaciones_bp.route('/publicaciones', methods=['GET'])
def obtener_publicaciones():
    usuario_id = request.args.get('usuario_id')
    
    if not usuario_id:
        return jsonify({'error': 'usuario_id es requerido'}), 400
    
    # Obtener solo publicaciones del usuario especificado
    publicaciones = Publicacion.query.filter_by(usuario_id=usuario_id).order_by(Publicacion.fecha_publicacion.desc()).all()
    
    result = []
    for pub in publicaciones:
        # Obtener etiquetas
        etiquetas = [e.etiqueta for e in pub.etiquetas]
        
        # Obtener comentarios con datos del usuario
        comentarios = []
        for com in pub.comentarios:
            comentarios.append({
                'comentario_id': com.comentario_id,
                'usuario_id': com.usuario_id,
                'contenido': com.contenido,
                'fecha_comentario': com.fecha_comentario.isoformat(),
                'usuario_nombre': com.usuario.nombre_completo,
                'usuario_foto': com.usuario.foto_perfil_url
            })
        
        result.append({
            'publicacion_id': pub.publicacion_id,
            'usuario_id': pub.usuario_id,
            'imagen_url': pub.imagen_url,
            'descripcion': pub.descripcion or '',
            'fecha_publicacion': pub.fecha_publicacion.isoformat(),
            'etiquetas': etiquetas,
            'usuario_nombre': pub.usuario.nombre_completo,
            'usuario_foto': pub.usuario.foto_perfil_url,
            'comentarios': comentarios
        })
    
    response = jsonify(result)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response


@publicaciones_bp.route('/publicaciones/feed', methods=['GET'])
def obtener_feed():
    usuario_id = request.args.get('usuario_id')
    
    if not usuario_id:
        return jsonify({'error': 'usuario_id es requerido'}), 400
    
    # Obtener publicaciones del usuario y sus amigos
    query = db.session.execute(
        text('''
            SELECT p.* FROM publicaciones p
            WHERE p.usuario_id = :usuario_id
            OR p.usuario_id IN (
                SELECT amigo_id FROM amigos WHERE usuario_id = :usuario_id
            )
            ORDER BY p.fecha_publicacion DESC
        '''),
        {'usuario_id': usuario_id}
    )
    
    publicaciones = []
    for row in query:
        pub_dict = dict(row._mapping)
        # Obtener etiquetas
        etiquetas = db.session.execute(
            text('SELECT etiqueta FROM etiquetas_publicacion WHERE publicacion_id = :pub_id'),
            {'pub_id': pub_dict['publicacion_id']}
        )
        etiquetas_list = [e[0] for e in etiquetas]
        
        # Obtener usuario
        usuario = db.session.execute(
            text('SELECT nombre_completo, foto_perfil_url FROM usuarios WHERE usuario_id = :user_id'),
            {'user_id': pub_dict['usuario_id']}
        ).first()
        
        # Obtener comentarios
        comentarios_query = db.session.execute(
            text('''
                SELECT c.comentario_id, c.usuario_id, c.contenido, c.fecha_comentario,
                       u.nombre_completo as usuario_nombre, u.foto_perfil_url as usuario_foto
                FROM comentarios c
                JOIN usuarios u ON c.usuario_id = u.usuario_id
                WHERE c.publicacion_id = :pub_id
                ORDER BY c.fecha_comentario ASC
            '''),
            {'pub_id': pub_dict['publicacion_id']}
        )
        
        comentarios = []
        for com in comentarios_query:
            com_dict = dict(com._mapping)
            comentarios.append({
                'comentario_id': com_dict['comentario_id'],
                'usuario_id': com_dict['usuario_id'],
                'contenido': com_dict['contenido'],
                'fecha_comentario': com_dict['fecha_comentario'].isoformat(),
                'usuario_nombre': com_dict['usuario_nombre'],
                'usuario_foto': com_dict['usuario_foto']
            })
        
        publicaciones.append({
            'publicacion_id': pub_dict['publicacion_id'],
            'usuario_id': pub_dict['usuario_id'],
            'imagen_url': pub_dict['imagen_url'],
            'descripcion': pub_dict['descripcion'] or '',
            'fecha_publicacion': pub_dict['fecha_publicacion'].isoformat(),
            'etiquetas': etiquetas_list,
            'usuario_nombre': usuario[0] if usuario else f'Usuario {pub_dict["usuario_id"]}',
            'usuario_foto': usuario[1] if usuario else 'https://via.placeholder.com/40',
            'comentarios': comentarios
        })
    
    response = jsonify(publicaciones)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response


@publicaciones_bp.route('/publicaciones', methods=['POST', 'OPTIONS'])
def crear_publicacion():
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response
    
    try:
        data = request.json
        etiquetas_detectadas = []

        if data.get('imagen_base64'):
            try:
                image_bytes = decode_base64_image(data['imagen_base64'])
                etiquetas_detectadas = obtener_etiquetas(image_bytes)
            except RekognitionServiceError as exc:
                return jsonify({'error': str(exc), 'code': exc.code}), exc.status_code

        etiquetas_usuario = data.get('etiquetas', [])
        etiquetas_finales = []
        for etiqueta in [*etiquetas_usuario, *etiquetas_detectadas]:
            etiqueta_normalizada = str(etiqueta).strip().lower()
            if etiqueta_normalizada and etiqueta_normalizada not in etiquetas_finales:
                etiquetas_finales.append(etiqueta_normalizada)
        
        publicacion = Publicacion(
            usuario_id=data['usuario_id'],
            imagen_url=data['imagen_url'],
            descripcion=data.get('descripcion', '')
        )
        
        db.session.add(publicacion)
        db.session.flush()  # Para obtener el ID antes de commit
        
        # Agregar etiquetas
        for etiqueta in etiquetas_finales:
            etiqueta_obj = EtiquetaPublicacion(
                publicacion_id=publicacion.publicacion_id,
                etiqueta=etiqueta
            )
            db.session.add(etiqueta_obj)
        
        db.session.commit()
        
        response = jsonify({
            'message': 'Publicación creada',
            'publicacion_id': publicacion.publicacion_id,
            'etiquetas': etiquetas_finales,
        })
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response, 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@publicaciones_bp.route('/publicaciones/etiquetas', methods=['POST', 'OPTIONS'])
def detectar_etiquetas_publicacion():
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response

    data = request.get_json(silent=True) or {}
    image_base64 = data.get('imagen_base64')

    if not image_base64:
        return jsonify({'error': 'imagen_base64 es obligatorio'}), 400

    try:
        image_bytes = decode_base64_image(image_base64)
        etiquetas = [et.lower() for et in obtener_etiquetas(image_bytes)]
        response = jsonify({'etiquetas': etiquetas})
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response, 200
    except RekognitionServiceError as exc:
        return jsonify({'error': str(exc), 'code': exc.code}), exc.status_code


@publicaciones_bp.route('/publicaciones/<int:publicacion_id>/comentarios', methods=['POST', 'OPTIONS'])
def agregar_comentario(publicacion_id):
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response
    
    try:
        data = request.json
        print("=== DATOS RECIBIDOS ===")
        print(f"publicacion_id: {publicacion_id}")
        print(f"data: {data}")
        print(f"contenido recibido: {data.get('contenido')}")
        
        comentario = Comentario(
            publicacion_id=publicacion_id,
            usuario_id=data['usuario_id'],
            contenido=data['contenido']
        )
        
        db.session.add(comentario)
        db.session.commit()
        
        print(f"Comentario guardado - ID: {comentario.comentario_id}, contenido: {comentario.contenido}")
        
        response = jsonify({'message': 'Comentario agregado'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response, 201
    except Exception as e:
        db.session.rollback()
        print(f"ERROR: {str(e)}")
        return jsonify({'error': str(e)}), 500

@publicaciones_bp.route('/publicaciones/filtrar', methods=['GET'])
def filtrar_publicaciones():
    try:
        etiqueta = request.args.get('etiqueta')
        
        if not etiqueta:
            return jsonify({'error': 'etiqueta requerida'}), 400
        
        # Buscar publicaciones que contengan la etiqueta
        query = db.session.execute(
            text('''
                SELECT DISTINCT p.* FROM publicaciones p
                JOIN etiquetas_publicacion e ON p.publicacion_id = e.publicacion_id
                WHERE e.etiqueta ILIKE :etiqueta
                ORDER BY p.fecha_publicacion DESC
            '''),
            {'etiqueta': f'%{etiqueta}%'}
        )
        
        result = []
        for row in query:
            pub_dict = dict(row._mapping)
            
            # Obtener etiquetas de la publicación
            etiquetas = db.session.execute(
                text('SELECT etiqueta FROM etiquetas_publicacion WHERE publicacion_id = :pub_id'),
                {'pub_id': pub_dict['publicacion_id']}
            )
            etiquetas_list = [e[0] for e in etiquetas]
            
            # Obtener usuario
            usuario = db.session.execute(
                text('SELECT nombre_completo, foto_perfil_url FROM usuarios WHERE usuario_id = :user_id'),
                {'user_id': pub_dict['usuario_id']}
            ).first()
            
            result.append({
                'publicacion_id': pub_dict['publicacion_id'],
                'usuario_id': pub_dict['usuario_id'],
                'imagen_url': pub_dict['imagen_url'],
                'descripcion': pub_dict['descripcion'] or '',
                'fecha_publicacion': pub_dict['fecha_publicacion'].isoformat(),
                'etiquetas': etiquetas_list,
                'usuario_nombre': usuario[0] if usuario else f'Usuario {pub_dict["usuario_id"]}',
                'usuario_foto': usuario[1] if usuario else 'https://via.placeholder.com/40'
            })
        
        response = jsonify(result)
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@publicaciones_bp.route('/publicaciones/<int:publicacion_id>', methods=['DELETE', 'OPTIONS'])
def eliminar_publicacion(publicacion_id):
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'DELETE')
        return response
    
    try:
        publicacion = Publicacion.query.get(publicacion_id)
        if not publicacion:
            return jsonify({'error': 'Publicación no encontrada'}), 404
        
        # Eliminar etiquetas primero (por la relación)
        for etiqueta in publicacion.etiquetas:
            db.session.delete(etiqueta)
        
        # Eliminar comentarios
        for comentario in publicacion.comentarios:
            db.session.delete(comentario)
        
        db.session.delete(publicacion)
        db.session.commit()
        
        response = jsonify({'message': 'Publicación eliminada'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500