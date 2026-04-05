Crear un entorno virtual para python

Crear la base de datos en postgres con el sigueinte comando:
```bash
docker run -d --name postgres-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_USER=postgres -e POSTGRES_DB=mydatabase -p 5432:5432 postgres:16

```

Crer un archivo ``.env`` con el siguiente contenido, en la carpeta backend:

```env
FLASK_APP=app
FLASK_ENV=development
SECRET_KEY=dev
# DATABASE_URL=sqlite:///../database/app.db
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mydatabase
# DATABASE_URL=postgresql://usuario:contraseña@localhost:5432/nombre_db
AWS_ACCESS_KEY_ID=tu_access_key
AWS_SECRET_ACCESS_KEY=tu_secret_key
AWS_REGION=us-east-1
COGNITO_USER_POOL_ID=tu_user_pool_id
COGNITO_CLIENT_ID=tu_client_id
COGNITO_CLIENT_SECRET=tu_client_secret
REKOGNITION_COLLECTION_ID=users
```

Ejecuta esta línea de código para instalar las dependencias necesarias para el proyecto:

```bash
pip install -r requirements.txt
```


## Guia de prueba de endpoints
Aquí tienes una guía para probar todos los endpoints desde Postman. Cambia localhost:5000 por tu host/puerto si es diferente.

1. Registro de usuario
POST http://localhost:5000/api/registro
Body (JSON):
```json
{
  "nombre_completo": "Juan Pérez",
  "correo": "juan@email.com",
  "dpi": "1234567890101",
  "username": "juanp",
  "cognito_id": "aws-auth-567",
  "password_hash": "1234",
  "foto_perfil_url": "https://url-foto.com/juan.jpg"
}
```

Respuesta esperada:
```json
{
  "message": "Usuario registrado exitosamente"
}
```


2. Login de usuario
POST http://localhost:5000/api/login
Body (JSON):
```json
{
  "username": "juanp",
  "password": "1234"
}
``` 


Respuesta esperada:
```json
{
    "message": "Login exitoso",
    "usuario_id": "1"
}
```



3. Crear publicación
POST http://localhost:5000/api/publicaciones
Body (JSON):
```json
{
  "usuario_id": "ID_DEL_USUARIO",
  "imagen_url": "https://url-foto.com/post.jpg",
  "descripcion": "Mi nueva publicación",
  "etiquetas": ["Naturaleza", "Montaña"]
}
```

Respuesta esperada:
```json
{
    "message": "Publicación creada",
    "publicacion_id": 1
}
```




4. Obtener publicaciones (propias y amigos)
GET http://localhost:5000/api/publicaciones?usuario_id=ID_DEL_USUARIO

Respuesta esperada:
```json
[
    {
        "descripcion": "Mi nueva publicación",
        "fecha_publicacion": "Sat, 04 Apr 2026 22:49:28 GMT",
        "imagen_url": "https://url-foto.com/post.jpg",
        "publicacion_id": 1,
        "usuario_id": 1
    }
]
```



5. Comentar publicación
POST http://localhost:5000/api/publicaciones/1/comentarios
Body (JSON):
```json
{
  "usuario_id": "ID_DEL_USUARIO",
  "contenido": "¡Buen post!"
}
```

Respuesta esperada:
```json
{
    "message": "Comentario agregado"
}
```


6. Filtrar publicaciones por etiqueta
GET http://localhost:5000/api/publicaciones/filtrar?etiqueta=Montaña

Respuesta esperada:
```json
[
    {
        "descripcion": "Mi nueva publicación",
        "fecha_publicacion": "Sat, 04 Apr 2026 22:49:28 GMT",
        "imagen_url": "https://url-foto.com/post.jpg",
        "publicacion_id": 1,
        "usuario_id": 1
    }
]
```


7. Obtener/editar perfil
GET http://localhost:5000/api/perfil/ID_DEL_USUARIO
Respuesta esperada:
```json
{
    "cognito_id": "aws-auth-567",
    "correo": "miguelTubac@email.com",
    "dpi": "3061500133333",
    "foto_perfil_url": "https://url-foto.com/juan.jpg",
    "nombre_completo": "Miguel Tubac",
    "username": "miguel",
    "usuario_id": "1"
}
```

PUT http://localhost:5000/api/perfil/ID_DEL_USUARIO
Body (JSON) para editar:
//La contraseña no se actualiza, es necesario ingresarlo para que se actualice si no muestra un error
```json
{
  "nombre_completo": "Miguel. Actualizado",
  "dpi": "1234567890101",
  "foto_perfil_url": "https://url-foto.com/miguel-nueva.jpg",
  "password": "1234"
}
```

Respuesta esperada:
```json
{
    "message": "Perfil actualizado"
}
```

Respuesta esperada, si la contraseña es correcta:
```json
{
    "error": "Contraseña incorrecta"
}
```





8. Listar usuarios no amigos
GET http://localhost:5000/api/usuarios?usuario_id=ID_DEL_USUARIO

Respuesta esperada:
```json
[
    {
        "foto_perfil_url": "https://url-foto.com/miguel2.jpg",
        "nombre_completo": "Miguel Tubac2",
        "username": "miguel2",
        "usuario_id": 2
    }
]
```


9. Enviar solicitud de amistad
POST http://localhost:5000/api/usuarios/solicitud
Body (JSON):

```json
{
  "emisor_id": "ID_DEL_USUARIO",
  "receptor_id": "ID_DEL_OTRO_USUARIO"
}
```

Respuesta esperada:
```json
{
    "message": "Solicitud enviada",
    "solicitud_id": 1
}
```


10. Responder solicitud de amistad
PUT http://localhost:5000/api/usuarios/solicitud/ID_SOLICITUD
Body (JSON):
```json
{
  "estado": "aceptada"
}
```

o 

```json
{
  "estado": "rechazada"
}
```

Respuesta esperada:
```json
{
    "message": "Solicitud aceptada"
}
```



### Transmision en tiempo real (WebSocket)

#### Envia los mensajes en tiempo real usando WebSocket (Postman o frontend)
11. Enviar mensaje en tiempo real (WebSocket)
Usa la pestaña "WebSocket" de Postman o una app como Socket.io Client.
Evento: enviar_mensaje
Payload:

url para postman: ws://localhost:5000/socket.io/?EIO=4&transport=websocket

Usa ws:// para local y wss:// si usas HTTPS.
Conéctate. Postman mostrará "Connected" si la conexión es exitosa.

Envía el evento:

En el panel derecho, selecciona "Raw" y elige "JSON".
Escribe el siguiente mensaje (esto es el formato Socket.IO para emitir un evento personalizado):

```json
["enviar_mensaje", {"emisor_id": 1, "receptor_id": 2, "contenido": "¡Hola!"}]
```
Cambia los IDs por los reales de tus usuarios.
Haz clic en "Send".

Si tienes otro cliente conectado (otro Postman, o tu frontend), deberías recibir el evento "nuevo_mensaje" con el contenido enviado.

Notas importantes:

Flask-SocketIO usa el protocolo de Socket.IO, no WebSocket puro. Por eso el formato del mensaje es un array: [evento, payload].


### Para el escuchante de websocket (frontend o Postman):
1. Conexión 2: Receptor (escucha el mensaje)
Abre otra pestaña WebSocket en Postman (puedes duplicar la anterior).
Conéctate a la misma URL:

ws://localhost:5000/socket.io/?EIO=4&transport=websocket

En la sección de mensajes, selecciona "Listen for event".
Escribe el nombre del evento a escuchar:



12. Obtener mensajes de chat
GET http://localhost:5000/api/chat/mensajes?emisor_id=ID1&receptor_id=ID2






