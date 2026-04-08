const express = require('express');
const cors = require('cors');
const app = express();
const port = 7071;

// Middleware
app.use(cors());
app.use(express.json());

// Datos iniciales
let data = {
    estudiantes: [
        "Jens Jeremy Pablo Sosof - 202102771",
        "Engel Emilio Coc Raxjal - 202200314",
        "Miguel Adrian Tubac Agustin - 202101927"
    ]
};

// GET /api/estudiantes
app.get('/api/estudiantes', (req, res) => {
    console.log('GET /api/estudiantes');
    res.json(data);
});

// PUT /api/estudiantes
app.put('/api/estudiantes', (req, res) => {
    console.log('PUT /api/estudiantes');
    
    const nombre = req.body && req.body.nombre;
    
    if (!nombre) {
        return res.status(400).json({ 
            mensaje: "Enviar un campo 'nombre' en el body." 
        });
    }
    
    data.estudiantes.push(nombre);
    
    res.json({
        mensaje: `Estudiante "${nombre}" agregado exitosamente.`,
        estudiantes: data.estudiantes
    });
});

// Iniciar servidor
app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
    console.log(`GET: http://localhost:${port}/api/estudiantes`);
    console.log(`PUT: http://localhost:${port}/api/estudiantes`);
});