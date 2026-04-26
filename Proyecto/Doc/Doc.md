# UNIVERSIDAD DE SAN CARLOS DE GUATEMALA  
## FACULTAD DE INGENIERÍA  
### ESCUELA DE CIENCIAS Y SISTEMAS  

---

# MANUAL TÉCNICO  
## SEMI - SOCIAL

**Curso:** Seminario de Sistemas 1 — “A”  
**Catedrático:** Ing. Manuel Fernando Lopez  
**Auxiliar:** Carlos Palacios  

---

### Integrantes

- Jens Jeremy Pablo Sosof — 202102771  
- Miguel Adrian Tubac Agustin — 202101927  
- Engel Emilio Coc Raxjal — 202200314 

### 1. Arquitectura Utilizada
Esta es la arquitectura que se utilizo para el desarrollo de la aplicación, se utilizo una arquitectura de microservicios, donde cada servicio se encarga de una funcionalidad específica, esto permite una mayor escalabilidad y mantenimiento de la aplicación.

![Arquitectura](img/Arquitectura.jpeg)

### 2. Usuarios IAM

### 2.1 Usuario IAM Manejo de Bucket para imagenes, Translate, api gateway
Estos son los usuarios IAM que se utilizaron para el manejo de los buckets de S3, la función Lambda para el proceso de imagenes, la función Lambda para la traducción y el API Gateway.

![Usuario IAM](img/IAMJENS.png)

![Usuario IAM](img/iam2.png)

![Permisos IAM Jens](img/PermisosJens.png)


### 2.2 Usuario IAM Manejo de RDS, EC2, S3 frontend, LoadBalancer
Estos son los usuarios IAM que se utilizaron para el manejo de la base de datos, la instancia de EC2, el bucket de S3 para el frontend y el LoadBalancer.

![Usuario IAM](img/6.png)

### 3. Servicios Utilizados

#### 3.1 Buckets de S3

##### 3.1.1 Bucket para imagenes
Estos son los buckets de S3 que se utilizaron para el almacenamiento de las imagenes, tanto para las fotos de perfil como para las imagenes que se suben a la aplicación.

![Bucket de imagenes](img/BucketImagenes.png)

![Evidencia de Fotos de perfil en bucket](img/FotosPerfil.png)


##### 3.1.2 Bucket para Frontend
Este es el bucket de S3 que se utilizo para el almacenamiento del frontend de la aplicación, este bucket es publico y se utiliza para servir el frontend de la aplicación.

![Bucket de frontend](img/1.png)


Estos son las politicas del bucket de frontend, se le dio permisos publicos para que pueda ser accedido desde cualquier parte.

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::proyectowebg6/*"
        }
    ]
}
```

#### 3.3 Base de Datos
Se utilizo postgreSQL para la base de datos, se utilizo RDS para el manejo de la base de datos, se creo una instancia de RDS y se configuro para que pueda ser accedida desde la aplicación.

![Codigo Imagen](img/2.png)

#### 3.4 Aplicacion Web
Este es el link del frontend en S3, el frontend se desarrollo utilizando React, se utilizo Vite para el desarrollo del frontend, se utilizo Tailwind CSS para el diseño del frontend.

![Codigo Imagen](img/3.png)


#### 3.5 Funciones Lambda

##### 3.5.1 Funcion Lambda para Proceso de imagenes
Funcion Lambda para el proceso de imagenes, esta función se encarga de procesar las imagenes que se suben a la aplicación, se encarga de redimensionar las imagenes y de guardarlas en el bucket de S3 correspondiente.

![Lambda Para imagenes](img/FuncionesLambda.png)

![Codigo Imagen](img/FuncionImagen.png)

##### 3.5.2 Funcion para Traduccion 
Funcion Lambda para la traducción, esta función se encarga de traducir el texto que se ingresa en la aplicación, se utiliza el servicio de Amazon Translate para la traducción del texto.

![Traductor](img/Traductor.png)

##### 3.5.3 Funcion Lambda para el lex
Esta función Lambda se encarga de manejar las interacciones con el servicio de Amazon Lex, se encarga de enviar las preguntas del usuario al servicio de Amazon Lex y de recibir las respuestas del servicio de Amazon Lex para mostrarlas en la aplicación.

![Usuario IAM](img/lambdalex.png)

![Usuario IAM](img/lamblex.png)

#### 3.6 Pool Cognito
Se utilizo Amazon Cognito para el manejo de la autenticación y autorización de los usuarios, se creo un pool de usuarios en Amazon Cognito y se configuro para que pueda ser utilizado desde la aplicación.

![Usuario IAM](img/cognito.png)

#### 3.7 Configuración Amazon Flex
Se utilizo Amazon Lex para el manejo del chatbot de la aplicación, se creo un bot en Amazon Lex y se configuro para que pueda ser utilizado desde la aplicación, se le dio permisos al usuario IAM para que pueda acceder al servicio de Amazon Lex.

![Usuario IAM](img/lex.png)

![Usuario IAM](img/lex2.png)


#### 3.8 EC2
Se utilizo una instancia de EC2 para el manejo del backend de la aplicación, se configuro la instancia para que pueda ser accedida desde la aplicación y se instalo Python para el manejo del backend.

![Codigo Imagen](img/4.png)

#### 3.9 LoadBalancer
Este es el LoadBalancer que se utilizo para el manejo del tráfico de la aplicación, se configuro el LoadBalancer para que pueda ser accedido desde la aplicación y se configuro para que pueda manejar el tráfico de la aplicación.

![Codigo Imagen](img/5.png)
