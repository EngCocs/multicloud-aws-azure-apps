# app/modules/registro.py
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Usuario
from werkzeug.security import generate_password_hash
from app.modules.cognito_service import (
    registrar_usuario_cognito,
    confirmar_registro_cognito,
    CognitoServiceError,
)
from app.modules.rekognition_service import (
    decode_base64_image,
    indexar_cara_usuario,
    RekognitionServiceError,
)

registro_bp = Blueprint('registro', __name__)

@registro_bp.route('/registro', methods=['POST', 'OPTIONS'])
def registrar_usuario():
    # Manejar preflight CORS
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response
    
    try:
        data = request.get_json()
        print("Datos recibidos:", data)  # Para debugging
        
        required_fields = ['nombre_completo', 'correo', 'dpi', 'username', 'password_hash']
        
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'El campo {field} es obligatorio'}), 400

        # Validar unicidad
        if Usuario.query.filter_by(correo=data['correo']).first():
            return jsonify({'error': 'El correo ya está registrado'}), 400
        if Usuario.query.filter_by(dpi=data['dpi']).first():
            return jsonify({'error': 'El DPI ya está registrado'}), 400
        if Usuario.query.filter_by(username=data['username']).first():
            return jsonify({'error': 'El nombre de usuario ya está registrado'}), 400

        cognito_id_input = data.get('cognito_id')
        if cognito_id_input and not str(cognito_id_input).startswith('cognito_'):
            cognito_id = cognito_id_input
        else:
            try:
                cognito_id = registrar_usuario_cognito(
                    username=data['correo'],
                    password=data['password_hash'],
                    nombre_completo=data['nombre_completo'],
                )
            except CognitoServiceError as exc:
                return jsonify({'error': str(exc), 'code': exc.code}), exc.status_code

        if Usuario.query.filter_by(cognito_id=cognito_id).first():
            return jsonify({'error': 'El cognito_id ya está registrado'}), 400

        # Encriptar contraseña
        password_hash = generate_password_hash(data['password_hash'])
        
        nuevo_usuario = Usuario(
            nombre_completo=data['nombre_completo'],
            correo=data['correo'],
            dpi=data['dpi'],
            username=data['username'],
            cognito_id=cognito_id,
            password_hash=password_hash,
            foto_perfil_url=data.get('foto_perfil_url', ''),
        )
        
        db.session.add(nuevo_usuario)
        db.session.commit()

        face_id = None
        warning_rekognition = None
        foto_perfil_base64 = data.get('foto_perfil_base64')

        if foto_perfil_base64:
            try:
                image_bytes = decode_base64_image(foto_perfil_base64)
                face_id = indexar_cara_usuario(image_bytes, nuevo_usuario.usuario_id)
            except RekognitionServiceError as exc:
                warning_rekognition = str(exc)
            except Exception as exc:
                warning_rekognition = f'No se pudo indexar rostro: {str(exc)}'
        
        payload = {
            'message': 'Usuario registrado. Revisa tu correo para confirmar tu cuenta.',
            'usuario_id': nuevo_usuario.usuario_id,
            'cognito_id': cognito_id,
            'correo': data['correo'],
            'requires_confirmation': True,
        }
        if face_id:
            payload['face_id'] = face_id
        if warning_rekognition:
            payload['warning_rekognition'] = warning_rekognition

        response = jsonify(payload)
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response, 201
        
    except Exception as e:
        print("Error en registro:", str(e))
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@registro_bp.route('/verificar', methods=['POST', 'OPTIONS'])
def verificar_correo():
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response

    data = request.get_json(silent=True) or {}
    correo = (data.get('correo') or '').strip()
    codigo = (data.get('codigo') or '').strip()

    if not correo or not codigo:
        return jsonify({'error': 'correo y codigo son obligatorios'}), 400

    try:
        confirmar_registro_cognito(correo, codigo)
        response = jsonify({'message': 'Correo verificado correctamente'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response, 200
    except CognitoServiceError as exc:
        return jsonify({'error': str(exc), 'code': exc.code}), exc.status_code