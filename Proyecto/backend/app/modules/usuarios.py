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
    # Usuarios que no son amigos ni el propio usuario
    query = db.session.execute(
        text('''
        SELECT u.usuario_id, u.username, u.nombre_completo, u.foto_perfil_url
        FROM usuarios u
        WHERE u.usuario_id != :usuario_id
        AND u.usuario_id NOT IN (
            SELECT amigo_id FROM amigos WHERE usuario_id = :usuario_id
        )
    '''), {'usuario_id': usuario_id})
    usuarios = [dict(row._mapping) for row in query]
    return jsonify(usuarios)

@usuarios_bp.route('/usuarios/solicitud', methods=['POST'])
def enviar_solicitud():
    data = request.json
    emisor_id = data.get('emisor_id')
    receptor_id = data.get('receptor_id')
    if not emisor_id or not receptor_id:
        return jsonify({'error': 'emisor_id y receptor_id son obligatorios'}), 400
    # Verificar que no exista ya una solicitud
    existente = SolicitudAmistad.query.filter_by(emisor_id=emisor_id, receptor_id=receptor_id).first()
    if existente:
        return jsonify({'error': 'Ya existe una solicitud pendiente o respondida'}), 400
    solicitud = SolicitudAmistad(emisor_id=emisor_id, receptor_id=receptor_id)
    db.session.add(solicitud)
    db.session.commit()
    return jsonify({'message': 'Solicitud enviada', 'solicitud_id': solicitud.solicitud_id}), 201

@usuarios_bp.route('/usuarios/solicitud/<int:solicitud_id>', methods=['PUT'])
def responder_solicitud(solicitud_id):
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
        db.session.add(Amigo(usuario_id=solicitud.emisor_id, amigo_id=solicitud.receptor_id))
        db.session.add(Amigo(usuario_id=solicitud.receptor_id, amigo_id=solicitud.emisor_id))
        db.session.commit()
    return jsonify({'message': f'Solicitud {estado}'})
