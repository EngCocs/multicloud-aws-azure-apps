from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Usuario
from app.modules.cognito_service import (
    iniciar_sesion_cognito,
    actualizar_atributos_cognito,
    CognitoServiceError,
)

perfil_bp = Blueprint('perfil', __name__)

@perfil_bp.route('/perfil/<int:usuario_id>', methods=['GET', 'PUT'])
def editar_perfil(usuario_id):
    usuario = Usuario.query.get(usuario_id)
    if not usuario:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    if request.method == 'GET':
        return jsonify({
            'usuario_id': str(usuario.usuario_id),
            'nombre_completo': usuario.nombre_completo,
            'correo': usuario.correo,
            'dpi': usuario.dpi,
            'foto_perfil_url': usuario.foto_perfil_url,
            'username': usuario.username,
            'cognito_id': usuario.cognito_id,
            'face_id': None,
        })
    elif request.method == 'PUT':
        data = request.get_json(silent=True) or {}
        correo_actual = usuario.correo

        
        if 'password' not in data:
            return jsonify({'error': 'Contraseña requerida para modificar datos'}), 400

        try:
            iniciar_sesion_cognito(usuario.correo, data['password'])
        except CognitoServiceError as exc:
            return jsonify({'error': str(exc), 'code': exc.code}), exc.status_code

        
        cambios = {}
        for campo in ['nombre_completo', 'dpi', 'foto_perfil_url']:
            if campo in data:
                setattr(usuario, campo, data[campo])

        if 'nombre_completo' in data:
            cambios['name'] = data['nombre_completo']

        if 'correo' in data and data['correo']:
            cambios['email'] = data['correo']
            usuario.correo = data['correo']

        try:
           
            actualizar_atributos_cognito(correo_actual, cambios)
        except CognitoServiceError as exc:
            db.session.rollback()
            return jsonify({'error': str(exc), 'code': exc.code}), exc.status_code

        db.session.commit()
        return jsonify({'message': 'Perfil actualizado y sincronizado con Cognito'})
