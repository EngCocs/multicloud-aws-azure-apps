# app/routes.py
def register_blueprints(app):
    # Cambiar de app.routes a app.modules
    from app.modules.registro import registro_bp
    from app.modules.login import login_bp
    from app.modules.publicaciones import publicaciones_bp
    from app.modules.perfil import perfil_bp
    from app.modules.usuarios import usuarios_bp
    from app.modules.chat import chat_bp
    from app.modules.upload import upload_bp
    from app.modules.lex import lex_bp
    
    app.register_blueprint(registro_bp, url_prefix='/api')
    app.register_blueprint(login_bp, url_prefix='/api')
    app.register_blueprint(publicaciones_bp, url_prefix='/api')
    app.register_blueprint(perfil_bp, url_prefix='/api')
    app.register_blueprint(usuarios_bp, url_prefix='/api')
    app.register_blueprint(chat_bp, url_prefix='/api')
    app.register_blueprint(upload_bp, url_prefix='/api')
    app.register_blueprint(lex_bp, url_prefix='/api')
    
    print("✅ Blueprints registrados")