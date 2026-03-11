const { app } = require('@azure/functions');


let data = {
    estudiantes: [
        "Jens Jeremy Pablo Sosof - 202102771",
        "Engel Emilio Coc Raxjal - 202200314",
        "Miguel Adrian Tubac Agustin - 202101927"
    ]
};

// GET retorna la lista actual
app.http('EstudiantesGet', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'estudiantes',
    handler: async (request, context) => {
        context.log('GET /api/estudiantes');
        return {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            body: JSON.stringify(data)
        };
    }
});

// PUT agrega un nuevo estudiante
app.http('EstudiantesPut', {
    methods: ['PUT'],
    authLevel: 'anonymous',
    route: 'estudiantes',
    handler: async (request, context) => {
        context.log('PUT /api/estudiantes');

        const body = await request.json();
        const nombre = body && body.nombre;

        if (!nombre) {
            return {
                status: 400,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ mensaje: "Enviar un campo 'nombre' en el body." })
            };
        }

        data.estudiantes.push(nombre);

        return {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            body: JSON.stringify({
                mensaje: `Estudiante "${nombre}" agregado exitosamente.`,
                estudiantes: data.estudiantes
            })
        };
    }
});