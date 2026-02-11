from flask import Flask, jsonify

app = Flask(__name__)


INSTANCIA = "Maquina 2 - Api Python"
CURSO = "Seminario de Sistemas 1 A"
GRUPO = "Grupo #6"  

@app.route('/check', methods=['GET'])
def check():
    """Endpoint de verificación de estado"""
    return '', 200

@app.route('/info', methods=['GET'])
def info():
    """Endpoint que retorna información de la instancia"""
    return jsonify({
        "Instancia": INSTANCIA,
        "Curso": CURSO,
        "Grupo": GRUPO
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)