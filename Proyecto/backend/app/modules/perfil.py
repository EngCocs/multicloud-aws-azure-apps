from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Usuario
from werkzeug.security import check_password_hash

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
            'cognito_id': usuario.cognito_id
        })
    elif request.method == 'PUT':
        data = request.json
        # Se requiere contraseña para modificar (simulado, sin validación real)
        if 'password' not in data:
            return jsonify({'error': 'Contraseña requerida para modificar datos'}), 400

        if not check_password_hash(usuario.password_hash, data['password']):
            return jsonify({'error': 'Contraseña incorrecta'}), 401

        # Actualizar campos permitidos
        for campo in ['nombre_completo', 'dpi', 'foto_perfil_url']:
            if campo in data:
                setattr(usuario, campo, data[campo])
        db.session.commit()
        return jsonify({'message': 'Perfil actualizado'})
