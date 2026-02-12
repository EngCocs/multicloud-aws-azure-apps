const express = require('express');
const app = express();
const PORT = 5000;

//  Endpoint de verificación de estado /check
app.get('/check', (req, res) => {
    res.status(200).send('OK');
});

// Endpoint de informacion /info 
app.get('/info', (req, res) => {
    res.json({
        "Instancia": "Maquina 1 - API Node.js", 
        "Curso": "Seminario de Sistemas 1 A",   
        "Grupo": "Grupo #6"                      
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});