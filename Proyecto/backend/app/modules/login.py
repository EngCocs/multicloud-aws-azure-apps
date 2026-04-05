
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Usuario
from werkzeug.security import check_password_hash
# Aquí se importarán los servicios de AWS Cognito y Rekognition

login_bp = Blueprint('login', __name__)

@login_bp.route('/login', methods=['POST'])
def login_usuario():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    if not username or not password:
        return jsonify({'error': 'Usuario y contraseña son obligatorios'}), 400

    usuario = Usuario.query.filter_by(username=username).first()
    if not usuario:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    # Validar la contraseña encriptada
    if not check_password_hash(usuario.password_hash, password):
        return jsonify({'error': 'Contraseña incorrecta'}), 401
    return jsonify({'message': 'Login exitoso', 'usuario_id': str(usuario.usuario_id)}), 200
