from flask import Blueprint, request, jsonify
from app.extensions import db, socketio
from app.models import MensajeChat

chat_bp = Blueprint('chat', __name__)

# app/modules/chat.py
@chat_bp.route('/chat/mensajes', methods=['GET'])
def obtener_mensajes():
    emisor_id = request.args.get('emisor_id')
    receptor_id = request.args.get('receptor_id')
    
    print(f"📨 Obteniendo mensajes - emisor: {emisor_id}, receptor: {receptor_id}")
    
    if not emisor_id or not receptor_id:
        return jsonify({'error': 'emisor_id y receptor_id son obligatorios'}), 400
    
    try:
        emisor_id = int(emisor_id)
        receptor_id = int(receptor_id)
    except ValueError:
        return jsonify({'error': 'IDs deben ser números'}), 400
    
    mensajes = MensajeChat.query.filter(
        ((MensajeChat.emisor_id == emisor_id) & (MensajeChat.receptor_id == receptor_id)) |
        ((MensajeChat.emisor_id == receptor_id) & (MensajeChat.receptor_id == emisor_id))
    ).order_by(MensajeChat.fecha_envio.asc()).all()
    
    return jsonify([{
        'mensaje_id': m.mensaje_id,
        'emisor_id': m.emisor_id,
        'receptor_id': m.receptor_id,
        'contenido': m.contenido,
        'leido': m.leido,
        'fecha_envio': m.fecha_envio.isoformat()
    } for m in mensajes])
# app/modules/chat.py - Actualiza el evento enviar_mensaje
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
    
    # Emitir al receptor (usando su sala)
    socketio.emit('nuevo_mensaje', {
        'mensaje_id': mensaje.mensaje_id,
        'emisor_id': mensaje.emisor_id,
        'receptor_id': mensaje.receptor_id,
        'contenido': mensaje.contenido,
        'fecha_envio': mensaje.fecha_envio.isoformat()
    }, room=str(receptor_id))
    
    # También emitir al emisor para confirmación (opcional)
    socketio.emit('mensaje_enviado', {
        'mensaje_id': mensaje.mensaje_id,
        'emisor_id': mensaje.emisor_id,
        'receptor_id': mensaje.receptor_id,
        'contenido': mensaje.contenido,
        'fecha_envio': mensaje.fecha_envio.isoformat()
    }, room=str(emisor_id))
# app/modules/chat.py - Agrega el evento para registrar usuario
@socketio.on('registrar_usuario')
def handle_registrar_usuario(data):
    usuario_id = data.get('usuario_id')
    if usuario_id:
        # Unir al usuario a una sala con su ID
        room = str(usuario_id)
        socketio.server.enter_room(request.sid, room)
        print(f"✅ Usuario {usuario_id} registrado en sala {room}")