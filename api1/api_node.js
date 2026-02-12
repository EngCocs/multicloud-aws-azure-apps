const express = require('express');
const app = express();
const PORT = 3000;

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

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});