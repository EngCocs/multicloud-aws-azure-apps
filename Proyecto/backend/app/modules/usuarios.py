# app/modules/usuarios.py
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Usuario, SolicitudAmistad, Amigo
from sqlalchemy import text

usuarios_bp = Blueprint('usuarios', __name__)

@usuarios_bp.route('/usuarios', methods=['GET'])
def listar_usuarios():
    usuario_id = request.args.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'usuario_id es requerido'}), 400
    
    query = db.session.execute(
        text('''
            SELECT u.usuario_id, u.username, u.nombre_completo, u.foto_perfil_url
            FROM usuarios u
            WHERE u.usuario_id != :usuario_id
            AND u.usuario_id NOT IN (
                SELECT amigo_id FROM amigos WHERE usuario_id = :usuario_id
            )
            AND u.usuario_id NOT IN (
                SELECT emisor_id FROM solicitudes_amistad 
                WHERE receptor_id = :usuario_id AND estado = 'pendiente'
            )
            AND u.usuario_id NOT IN (
                SELECT receptor_id FROM solicitudes_amistad 
                WHERE emisor_id = :usuario_id AND estado = 'pendiente'
            )
        '''), 
        {'usuario_id': usuario_id}
    )
    usuarios = [dict(row._mapping) for row in query]
    
    response = jsonify(usuarios)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response


@usuarios_bp.route('/usuarios/solicitud', methods=['POST', 'OPTIONS'])
def enviar_solicitud():
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response
    
    data = request.json
    emisor_id = data.get('emisor_id')
    receptor_id = data.get('receptor_id')
    
    if not emisor_id or not receptor_id:
        return jsonify({'error': 'emisor_id y receptor_id son obligatorios'}), 400
    
    # Verificar que no exista ya una solicitud
    existente = SolicitudAmistad.query.filter_by(
        emisor_id=emisor_id, 
        receptor_id=receptor_id,
        estado='pendiente'
    ).first()
    
    if existente:
        return jsonify({'error': 'Ya existe una solicitud pendiente'}), 400
    
    solicitud = SolicitudAmistad(emisor_id=emisor_id, receptor_id=receptor_id, estado='pendiente')
    db.session.add(solicitud)
    db.session.commit()
    
    response = jsonify({'message': 'Solicitud enviada', 'solicitud_id': solicitud.solicitud_id})
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response, 201


@usuarios_bp.route('/usuarios/solicitud/<int:solicitud_id>', methods=['PUT', 'OPTIONS'])
def responder_solicitud(solicitud_id):
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        return response
    
    data = request.json
    estado = data.get('estado')
    
    if estado not in ['aceptada', 'rechazada']:
        return jsonify({'error': 'Estado inválido'}), 400
    
    solicitud = SolicitudAmistad.query.get(solicitud_id)
    if not solicitud:
        return jsonify({'error': 'Solicitud no encontrada'}), 404
    
    solicitud.estado = estado
    db.session.commit()
    
    # Si se acepta, crear relación de amistad en ambos sentidos
    if estado == 'aceptada':
        # Verificar si ya existe la relación
        existe1 = Amigo.query.filter_by(usuario_id=solicitud.emisor_id, amigo_id=solicitud.receptor_id).first()
        existe2 = Amigo.query.filter_by(usuario_id=solicitud.receptor_id, amigo_id=solicitud.emisor_id).first()
        
        # Crear ambas direcciones de la amistad
        if not existe1:
            db.session.add(Amigo(usuario_id=solicitud.emisor_id, amigo_id=solicitud.receptor_id))
        if not existe2:
            db.session.add(Amigo(usuario_id=solicitud.receptor_id, amigo_id=solicitud.emisor_id))
        db.session.commit()
        
        # También eliminar cualquier solicitud inversa pendiente
        solicitud_inversa = SolicitudAmistad.query.filter_by(
            emisor_id=solicitud.receptor_id,
            receptor_id=solicitud.emisor_id,
            estado='pendiente'
        ).first()
        if solicitud_inversa:
            solicitud_inversa.estado = 'aceptada'
            db.session.commit()
    
    response = jsonify({'message': f'Solicitud {estado}'})
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@usuarios_bp.route('/usuarios/solicitudes', methods=['GET'])
def obtener_solicitudes_pendientes():
    usuario_id = request.args.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'usuario_id es requerido'}), 400
    
    query = db.session.execute(
        text('''
            SELECT s.solicitud_id, s.emisor_id, s.receptor_id, s.estado, s.fecha_envio as fecha_solicitud,
                   u.nombre_completo as usuario_nombre, u.foto_perfil_url as usuario_foto
            FROM solicitudes_amistad s
            JOIN usuarios u ON s.emisor_id = u.usuario_id
            WHERE s.receptor_id = :usuario_id AND s.estado = 'pendiente'
            ORDER BY s.fecha_envio DESC
        '''), 
        {'usuario_id': usuario_id}
    )
    solicitudes = [dict(row._mapping) for row in query]
    
    response = jsonify(solicitudes)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response


@usuarios_bp.route('/usuarios/amigos', methods=['GET'])
def obtener_amigos():
    usuario_id = request.args.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'usuario_id es requerido'}), 400
    
    # Verificar que el usuario existe
    usuario = Usuario.query.get(usuario_id)
    if not usuario:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    
    query = db.session.execute(
        text('''
            SELECT a.amigo_id, a.fecha_amistad, 
                   u.nombre_completo as amigo_nombre, 
                   u.foto_perfil_url as amigo_foto,
                   u.username
            FROM amigos a
            JOIN usuarios u ON a.amigo_id = u.usuario_id
            WHERE a.usuario_id = :usuario_id
            AND EXISTS (
                SELECT 1 FROM amigos a2 
                WHERE a2.usuario_id = a.amigo_id AND a2.amigo_id = a.usuario_id
            )
            ORDER BY a.fecha_amistad DESC
        '''), 
        {'usuario_id': usuario_id}
    )
    amigos = [dict(row._mapping) for row in query]
    
    response = jsonify(amigos)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@usuarios_bp.route('/usuarios/amigos/<int:amigo_id>', methods=['DELETE', 'OPTIONS'])
def eliminar_amigo(amigo_id):
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'DELETE')
        return response
    
    data = request.json
    usuario_id = data.get('usuario_id')
    
    if not usuario_id:
        return jsonify({'error': 'usuario_id es requerido'}), 400
    
    # Verificar que existe la relación de amistad
    amistad1 = Amigo.query.filter_by(usuario_id=usuario_id, amigo_id=amigo_id).first()
    amistad2 = Amigo.query.filter_by(usuario_id=amigo_id, amigo_id=usuario_id).first()
    
    if not amistad1 and not amistad2:
        return jsonify({'error': 'No existe relación de amistad'}), 404
    
    # Eliminar ambas relaciones de amistad (bidireccional)
    if amistad1:
        db.session.delete(amistad1)
    if amistad2:
        db.session.delete(amistad2)
    
    db.session.commit()
    
    response = jsonify({'message': 'Amigo eliminado correctamente'})
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@usuarios_bp.route('/usuarios/buscar', methods=['GET', 'OPTIONS'])
def buscar_usuarios():
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        return response
    
    usuario_id = request.args.get('usuario_id')
    query = request.args.get('q', '')
    
    if not usuario_id:
        return jsonify({'error': 'usuario_id es requerido'}), 400
    
    if not query or len(query) < 2:
        return jsonify([]), 200
    
    search_term = f'%{query}%'
    
    result = db.session.execute(
        text('''
            SELECT u.usuario_id, u.username, u.nombre_completo, u.foto_perfil_url
            FROM usuarios u
            WHERE u.usuario_id != :usuario_id
            AND (u.nombre_completo ILIKE :search OR u.username ILIKE :search)
            AND u.usuario_id NOT IN (
                SELECT amigo_id FROM amigos WHERE usuario_id = :usuario_id
            )
            AND u.usuario_id NOT IN (
                SELECT receptor_id FROM solicitudes_amistad 
                WHERE emisor_id = :usuario_id AND estado = 'pendiente'
            )
            AND u.usuario_id NOT IN (
                SELECT emisor_id FROM solicitudes_amistad 
                WHERE receptor_id = :usuario_id AND estado = 'pendiente'
            )
            ORDER BY u.nombre_completo
            LIMIT 20
        '''),
        {'usuario_id': usuario_id, 'search': search_term}
    )
    
    usuarios = [dict(row._mapping) for row in result]
    
    response = jsonify(usuarios)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

# app/modules/usuarios.py - Agrega este nuevo endpoint

@usuarios_bp.route('/usuarios/buscar-amigos', methods=['GET', 'OPTIONS'])
def buscar_amigos():
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        return response
    
    usuario_id = request.args.get('usuario_id')
    query = request.args.get('q', '')
    
    if not usuario_id:
        return jsonify({'error': 'usuario_id es requerido'}), 400
    
    if not query or len(query) < 2:
        return jsonify([]), 200
    
    search_term = f'%{query}%'
    
    # Buscar SOLO entre los amigos del usuario
    result = db.session.execute(
        text('''
            SELECT a.amigo_id, a.fecha_amistad, 
                   u.nombre_completo as amigo_nombre, 
                   u.foto_perfil_url as amigo_foto,
                   u.username
            FROM amigos a
            JOIN usuarios u ON a.amigo_id = u.usuario_id
            WHERE a.usuario_id = :usuario_id
            AND (u.nombre_completo ILIKE :search OR u.username ILIKE :search)
            ORDER BY u.nombre_completo
            LIMIT 20
        '''),
        {'usuario_id': usuario_id, 'search': search_term}
    )
    
    amigos = [dict(row._mapping) for row in result]
    
    print(f"🔍 Búsqueda de amigos: '{query}' - Usuario {usuario_id} - Encontrados: {len(amigos)}")
    
    response = jsonify(amigos)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response