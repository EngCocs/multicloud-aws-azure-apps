# app/modules/login.py
from flask import Blueprint, request, jsonify
from app.models import Usuario
from app.modules.cognito_service import iniciar_sesion_cognito, CognitoServiceError
from app.modules.rekognition_service import decode_base64_image, login_facial, RekognitionServiceError

login_bp = Blueprint('login', __name__)

@login_bp.route('/login', methods=['POST'])
def login_usuario():
    data = request.get_json(silent=True) or {}
    username_or_email = data.get('username')  # Puede ser username o email
    password = data.get('password')
    
    if not username_or_email or not password:
        return jsonify({'error': 'Usuario y contraseña son obligatorios'}), 400

   
    usuario = Usuario.query.filter(
        (Usuario.username == username_or_email) | 
        (Usuario.correo == username_or_email)
    ).first()
    
    if not usuario:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    
   
    try:
        auth_result = iniciar_sesion_cognito(usuario.correo, password)
    except CognitoServiceError as exc:
        return jsonify({'error': str(exc), 'code': exc.code}), exc.status_code
    
    return jsonify({
        'message': 'Login exitoso', 
        'usuario_id': usuario.usuario_id,
        'username': usuario.username,
        'correo': usuario.correo,
        'id_token': auth_result.get('IdToken'),
        'access_token': auth_result.get('AccessToken'),
        'refresh_token': auth_result.get('RefreshToken'),
        'token_type': auth_result.get('TokenType'),
        'expires_in': auth_result.get('ExpiresIn'),
    }), 200


@login_bp.route('/login/facial', methods=['POST', 'OPTIONS'])
def login_usuario_facial():
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response

    data = request.get_json(silent=True) or {}
    image_base64 = data.get('image_base64')

    if not image_base64:
        return jsonify({'error': 'image_base64 es obligatorio'}), 400

    try:
        image_bytes = decode_base64_image(image_base64)
        match = login_facial(image_bytes)
    except RekognitionServiceError as exc:
        return jsonify({'error': str(exc), 'code': exc.code}), exc.status_code

    usuario = None
    external_image_id = match.get('external_image_id')
    if external_image_id and str(external_image_id).isdigit():
        usuario = Usuario.query.get(int(external_image_id))

    if not usuario:
        return jsonify({'error': 'No se encontró usuario para el rostro reconocido'}), 404

    return jsonify({
        'message': 'Login facial exitoso',
        'usuario_id': usuario.usuario_id,
        'username': usuario.username,
        'correo': usuario.correo,
        'face_id': match.get('face_id'),
        'similarity': match.get('similarity'),
    }), 200

