<<<<<<< HEAD
<style>
.cover {
  font-family: "Segoe UI", Roboto, Arial, sans-serif;
  max-width: 820px;
  margin: 0 auto;
  padding: 48px 40px 56px;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0,0,0,.06);
  text-align: center;
}

.university {
  letter-spacing: .06em;
  font-weight: 800;
  font-size: 18px;
}

.faculty, .school {
  font-weight: 600;
  margin-top: 4px;
}

.divider {
  height: 3px;
  background: linear-gradient(90deg,#111827 0,#2563eb 40%,#22c55e 100%);
  border-radius: 3px;
  margin: 22px auto;
  width: 80%;
}

.title {
  font-size: 32px;
  font-weight: 800;
  margin-top: 10px;
  text-transform: uppercase;
}

.subtitle {
  font-size: 18px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 24px;
}

.meta-line {
  font-weight: 600;
  margin: 6px 0;
}

.team {
  margin-top: 26px;
  font-weight: 600;
  line-height: 1.8;
}

.logo {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e5e7eb;
  margin-bottom: 10px;
}
</style>


<div class="cover">

<img class="logo" src="./img/logo.jpg">

<div class="university">
UNIVERSIDAD DE SAN CARLOS DE GUATEMALA
</div>

<div class="faculty">
FACULTAD DE INGENIERÍA
</div>

<div class="school">
ESCUELA DE CIENCIAS Y SISTEMAS
</div>

<div class="divider"></div>

<h1 class="title">Manual Técnico</h1>
<div class="subtitle">CloudCinema</div>

<div class="meta-line">Curso: Seminario de Sistemas 1 — “A”</div>
<div class="meta-line">Catedrático: Ing. Manuel Fernando Lopez</div>
<div class="meta-line">Auxiliar: Carlos Palacios</div>

<div class="team">
Integrantes:<br>
Jens Jeremy Pablo Sosof — 202102771<br>
Miguel Adrian Tubac Agustin — 202101927<br>
Engel Emilio Coc Raxjal — 202200314
</div>

</div>

<div style="page-break-after: always;"></div>

=======
<p align="center">
<img src="./img/logo.jpg" width="120">
</p>

# UNIVERSIDAD DE SAN CARLOS DE GUATEMALA  
## FACULTAD DE INGENIERÍA  
### ESCUELA DE CIENCIAS Y SISTEMAS  

---

# MANUAL TÉCNICO  
## CloudCinema  

**Curso:** Seminario de Sistemas 1 — “A”  
**Catedrático:** Ing. Manuel Fernando Lopez  
**Auxiliar:** Carlos Palacios  

---

### Integrantes

- Jens Jeremy Pablo Sosof — 202102771  
- Miguel Adrian Tubac Agustin — 202101927  
- Engel Emilio Coc Raxjal — 202200314  
>>>>>>> a5188ce12586075537136670356163f6ab51da9f



## 1. Arquitectura del Sistema

![Arquitectura](img/Arquitectura.png)

Se implementó la siguiente arquitectura para el despliegue del sistema, la cual integra diversos servicios en la nube orientados a la disponibilidad, escalabilidad y almacenamiento de información.

**Frontend — Bucket S3**
El frontend fue desarrollado utilizando React junto con Vite y Tailwind CSS para la construcción de la interfaz web. Posteriormente, la aplicación fue desplegada en la nube mediante un bucket de Amazon S3 configurado para el alojamiento del sitio estático.

**Load Balancer**
El frontend se comunica con un balanceador de carga encargado de distribuir las solicitudes entrantes (tanto GET como POST) entre los distintos servicios backend disponibles, permitiendo así mejorar la tolerancia a fallos y la distribución del tráfico.

**Backend Python — EC2**
Se implementó un primer servicio backend utilizando Python y el framework Flask para el manejo de solicitudes HTTP. Este servicio se encuentra desplegado en una instancia de Amazon EC2, donde se ejecuta la lógica correspondiente al procesamiento de datos.

**Backend Node — EC2**
Como segundo servicio backend, se utilizó Node.js junto con el framework Express para la gestión de solicitudes. Al igual que el backend en Python, este servicio está alojado en una instancia independiente de Amazon EC2.

**Almacenamiento de Imágenes — Bucket S3**
Para la persistencia y gestión de archivos multimedia se empleó un bucket de Amazon S3 destinado al almacenamiento de imágenes. En este repositorio se guardan tanto los pósters de las películas como las fotografías de perfil de los usuarios.

**Base de Datos PostgreSQL — RDS**

La persistencia de datos estructurados se gestionó mediante una base de datos PostgreSQL desplegada en Amazon RDS. Este servicio almacena información relacionada con los usuarios del sistema y sus listas de favoritos.
![Arquitectura](img/17.png)

La conexión de la base de datos desde DBeaver se realizo utilizando el endpoint proporcionado por Amazon RDS, junto con las credenciales de acceso configuradas durante la creación de la instancia. Esto permitió gestionar y consultar la base de datos de manera eficiente desde una interfaz gráfica.
![Base datos](img/18.png)

## 2. Usuarios IAM 

<<<<<<< HEAD
2.1. Usuario IAM utilizado para el manejo del frontend en Bucket S3 - Administrador_202102771

![IAM-Frontend-Bucket S3](img/IAMJENS.png)
=======
- 2.1. Usuario IAM utilizado para el manejo del frontend en Bucket S3 - Administrador_202102771

  ![IAM-Frontend-Bucket S3](img/IAMJENS.png)

- 2.2. Usuario IAM utilizado para el manejo del backend en EC2 y Bucket de Imágenes  Administrador_202101927

  ![IAM-Backend-EC2](img/22.png)
>>>>>>> a5188ce12586075537136670356163f6ab51da9f

## 3. Servicios utilizados


**Bucket para el frontend**

Esta es la configuración del bucket utilizado para alojar el frontend de la aplicación, el cual se configuró para permitir el acceso público a los archivos estáticos necesarios para la visualización del sitio web.
![Bucket Frontend](img/BucketFront.png)

**Politicas para Bucket S3 del Frontend**

![bucket s3 frontend - Politicas](img/PoliticaBucketS3front.png)

``` json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::practica1-web-g6/*"
    }
  ]
}
```

La política habilita acceso público de solo lectura a todos los objetos del bucket, sin conceder permisos de escritura, eliminación ni listado del bucket.

Desde el punto de vista de seguridad, esto convierte al bucket en públicamente accesible para lectura, lo cual es común en escenarios de hosting de contenido estático, pero implica que cualquier usuario puede descargar los archivos si conoce su URL.

**Bucket para las imagenes**

Este bucket se configuró para almacenar las imágenes utilizadas en la aplicación, incluyendo los pósters de las películas y las fotografías de perfil de los usuarios. Se establecieron políticas de acceso adecuadas para garantizar la seguridad y disponibilidad de los archivos.
![Bucket Frontend](img/19.png)

<<<<<<< HEAD
=======
Estas son las politicas de acceso para el bucket de imágenes, las cuales permiten el acceso público de solo lectura a los objetos del bucket, asegurando que los archivos multimedia puedan ser accedidos por la aplicación sin comprometer la seguridad del bucket.
![Bucket Frontend](img/21.png)

``` json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "AWS": "*"
            },
            "Action": [
                "s3:GetObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::practica1-images-g6",
                "arn:aws:s3:::practica1-images-g6/*"
            ]
        }
    ]
}
```

>>>>>>> a5188ce12586075537136670356163f6ab51da9f
**Grupo de seguridad para las EC2**

Estos fueron los grupos de seguridad utilizados para las instancias EC2, el cual permite el trafico HTTP y HTTPS desde cualquier origen, así como el acceso SSH desde cualquier dirección IP.
![Bucket Frontend](img/7.png)


**EC2 para backend en Node**

Se inicio con la creacion de la instacia EC2
![Bucket Frontend](img/4.png)

Se ingreso las claves de acceso y el grupo de seguridad
![Bucket Frontend](img/5.png)

Se finalizo la creacion de la instancia EC2
![Bucket Frontend](img/6.png)



**EC2 para backend en Python**

Se inicio con la creacion de la instacia EC2
![Bucket Frontend](img/1.png)

Se ingreso las claves de acceso y el grupo de seguridad
![Bucket Frontend](img/2.png)

Se finalizo la creacion de la instancia EC2
![Bucket Frontend](img/3.png)


**Conexión desde Termius**

Para establecer la conexión con las instancias EC2, se utilizó la aplicación Termius, ingresando la dirección IP pública de cada instancia junto con las claves de acceso correspondientes. Esto permitió acceder a los servidores para la configuración y despliegue de los servicios backend.
![Bucket Frontend](img/8.png)

Aca se copiaron los archivos desde local a las instancias EC2 utilizando SFTP, lo cual facilitó la transferencia de los archivos necesarios para el funcionamiento de los servicios backend.
![Bucket Frontend](img/9.png)

Se procedió a instalar las dependencias necesarias para cada backend, utilizando los comandos correspondientes para Python y Node.js, asegurando así el correcto funcionamiento de ambos servicios.
![Bucket Frontend](img/10.png)

Esta es la de Node.js

![Bucket Frontend](img/11.png)


**Creación del Balanceador de Carga**

Se creó un balanceador de carga en Amazon EC2 para distribuir el tráfico entre las instancias que alojan los servicios backend. Esto se configuró para manejar tanto solicitudes GET como POST, mejorando la disponibilidad y escalabilidad del sistema.
![Bucket Frontend](img/12.png)

Se configuro el mapeo de red:

![Bucket Frontend](img/13.png)

Se configuro los grupos de seguridad para el balanceador de carga, permitiendo el tráfico HTTP y HTTPS desde cualquier origen.
![Bucket Frontend](img/14.png)

Se configuro la comprobación de estado para asegurar que el balanceador de carga dirija el tráfico solo a las instancias que estén operativas.
![Bucket Frontend](img/15.png)

Se finalizo la creación del balanceador de carga, el cual ahora está listo para distribuir las solicitudes entre los servicios backend desplegados en las instancias EC2.

![Bucket Frontend](img/16.png)


## Aplicación web final

A continuación se muestra la aplicación web desplegada, la cual permite a los usuarios interactuar con el sistema para buscar películas, gestionar sus listas de favoritos y visualizar información relevante sobre las películas disponibles.
![Bucket Frontend](img/20.png)


