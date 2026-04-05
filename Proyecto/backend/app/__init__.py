from flask import Flask
from flask_cors import CORS

from .routes import register_blueprints

app = Flask(__name__)
CORS(app)
register_blueprints(app)

@app.route('/')
def index():
    return {'message': 'API de Red Social funcionando'}

if __name__ == '__main__':
    app.run(debug=True)