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


## 2. Usuarios IAM 

## 3. Servicios utilizados


**Bucket para el frontend**

![Bucket Frontend](img/BucketFront.png)

**Bucket para las imagenes**

**EC2 para backend en Node**

**EC2 para backend en Python**