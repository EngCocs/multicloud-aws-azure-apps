from flask import Blueprint, request, jsonify
from app.extensions import db, socketio
from app.models import MensajeChat

chat_bp = Blueprint('chat', __name__)

@chat_bp.route('/chat/mensajes', methods=['GET'])
def obtener_mensajes():
    emisor_id = request.args.get('emisor_id')
    receptor_id = request.args.get('receptor_id')
    if not emisor_id or not receptor_id:
        return jsonify({'error': 'emisor_id y receptor_id son obligatorios'}), 400
    mensajes = MensajeChat.query.filter(
        ((MensajeChat.emisor_id == emisor_id) & (MensajeChat.receptor_id == receptor_id)) |
        ((MensajeChat.emisor_id == receptor_id) & (MensajeChat.receptor_id == emisor_id))
    ).order_by(MensajeChat.fecha_envio.asc()).all()
    return jsonify([
        {
            'mensaje_id': m.mensaje_id,
            'emisor_id': str(m.emisor_id),
            'receptor_id': str(m.receptor_id),
            'contenido': m.contenido,
            'leido': m.leido,
            'fecha_envio': m.fecha_envio.isoformat()
        } for m in mensajes
    ])

# WebSocket para chat en tiempo real
@socketio.on('enviar_mensaje')
def handle_enviar_mensaje(data):
    emisor_id = data.get('emisor_id')
    receptor_id = data.get('receptor_id')
    contenido = data.get('contenido')
    if not emisor_id or not receptor_id or not contenido:
        return
    mensaje = MensajeChat(
        emisor_id=emisor_id,
        receptor_id=receptor_id,
        contenido=contenido
    )
    db.session.add(mensaje)
    db.session.commit()
    socketio.emit('nuevo_mensaje', {
        'mensaje_id': mensaje.mensaje_id,
        'emisor_id': str(mensaje.emisor_id),
        'receptor_id': str(mensaje.receptor_id),
        'contenido': mensaje.contenido,
        'fecha_envio': mensaje.fecha_envio.isoformat()
    }, room=str(receptor_id))
