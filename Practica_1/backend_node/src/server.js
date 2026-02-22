require('dotenv').config();

const app = require('./app');


const PORT = process.env.PORT || 5000;

const startServer = () => {
    try {
        app.listen(PORT, '0.0.0.0', () => {
            
            console.log(` Servidor Node.js iniciado correctamente`);
            console.log(`Puerto: ${PORT}`);
            
            
        });
    } catch (error) {
        console.error(' Error al iniciar el servidor:', error);
        process.exit(1);
    }
    //link http://localhost:3000
    console.log(`Servidor en: http://localhost:${PORT}`);
};

startServer();