from flask import Blueprint
from .modules.registro import registro_bp
from .modules.login import login_bp
from .modules.publicaciones import publicaciones_bp
from .modules.perfil import perfil_bp
from .modules.usuarios import usuarios_bp
from .modules.chat import chat_bp

api = Blueprint('api', __name__)

# Registrar blueprints de cada módulo
def register_blueprints(app):
	app.register_blueprint(registro_bp, url_prefix='/api')
	app.register_blueprint(login_bp, url_prefix='/api')
	app.register_blueprint(publicaciones_bp, url_prefix='/api')
	app.register_blueprint(perfil_bp, url_prefix='/api')
	app.register_blueprint(usuarios_bp, url_prefix='/api')
	app.register_blueprint(chat_bp, url_prefix='/api')
