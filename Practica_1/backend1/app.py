from flask import Flask
from flask_cors import CORS

from routes.auth import auth_bp
from routes.peliculas import peliculas_bp
from routes.lista import lista_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(auth_bp)
app.register_blueprint(peliculas_bp)
app.register_blueprint(lista_bp)

if __name__ == "__main__":
    app.run(debug=True)
