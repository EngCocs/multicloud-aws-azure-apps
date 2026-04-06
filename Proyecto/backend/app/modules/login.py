# app/modules/login.py
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Usuario
from werkzeug.security import check_password_hash

login_bp = Blueprint('login', __name__)

@login_bp.route('/login', methods=['POST'])
def login_usuario():
    data = request.json
    username_or_email = data.get('username')  # Puede ser username o email
    password = data.get('password')
    
    if not username_or_email or not password:
        return jsonify({'error': 'Usuario y contraseña son obligatorios'}), 400

    # Buscar por username O por email
    usuario = Usuario.query.filter(
        (Usuario.username == username_or_email) | 
        (Usuario.correo == username_or_email)
    ).first()
    
    if not usuario:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    
    # Validar la contraseña encriptada
    if not check_password_hash(usuario.password_hash, password):
        return jsonify({'error': 'Contraseña incorrecta'}), 401
    
    return jsonify({
        'message': 'Login exitoso', 
        'usuario_id': str(usuario.usuario_id),
        'username': usuario.username,
        'correo': usuario.correo
    }), 200