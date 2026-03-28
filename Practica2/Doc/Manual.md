

# UNIVERSIDAD DE SAN CARLOS DE GUATEMALA  
## FACULTAD DE INGENIERÍA  
### ESCUELA DE CIENCIAS Y SISTEMAS  

---

# MANUAL TÉCNICO  
## TaskFlow + CloudDrive 

**Curso:** Seminario de Sistemas 1 — “A”  
**Catedrático:** Ing. Manuel Fernando Lopez  
**Auxiliar:** Carlos Palacios  

---

### Integrantes

- Jens Jeremy Pablo Sosof — 202102771  
- Miguel Adrian Tubac Agustin — 202101927  
- Engel Emilio Coc Raxjal — 202200314 

### 1. Arquitecturas utilizadas

##### 1.1 Arquitectura en AWS

La arquitectura en AWS se compone de los siguientes servicios organizados en capas:

![Arquitectura AWS](img/AAWS.png)

**Capa de Presentación (Frontend)**

Amazon S3 (Bucket Estático): Se aloja la aplicación web estática en un bucket con hosting habilitado.

Nombre del bucket: practica2semi1a1s2026paginawebg6

![S3](img/1.png)

Estas son las políticas de acceso público para el bucket S3 del frontend:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::practica2semi1a1s2026paginawebg6/*"
        }
    ]
}
```

**Capa de Lógica de Negocio (Backend)**

2 instancias EC2:

EC2 Node.js: Contiene el servidor backend desarrollado en Node.js.

EC2 Python: Contiene el servidor backend desarrollado en Python.

![EC2](img/4.png)

Elastic Load Balancer (ELB): Distribuye el tráfico entrante entre las dos instancias EC2, eliminando el punto único de falla.

![ELB](img/5.png)

**Capa de Datos**

Amazon RDS: Base de datos relacional que almacena usuarios, tareas y URLs de archivos.

![RDS](img/6.png)

Amazon S3 (Bucket de Archivos): Almacena los archivos subidos por los usuarios (imágenes, textos). Cada archivo es público y accesible mediante URL.

![S3](img/3.png)

**Capa Serverless**

AWS Lambda: Funciones serverless que gestionan la carga de archivos.

uploadImage: Maneja la subida de imágenes al bucket S3.

uploadTextFile: Maneja la subida de archivos de texto.

![lambda](img/7.png)

Conexion de imagenes:

![lambda](img/8.png)

Conexion de archivos de texto:

![lambda](img/9.png)

API Gateway: Expone endpoints REST para invocar las funciones Lambda desde el frontend.

![lambda](img/10.png)

**Seguridad**

IAM: Se crearon usuarios específicos con políticas limitadas para EC2, S3, RDS y Lambda, aplicando el principio de mínimo privilegio.

![lambda](img/14.png)

Grupos de Seguridad: Las instancias EC2 tienen reglas de firewall que solo permiten tráfico en los puertos necesarios (80/443 para HTTP/HTTPS y puerto del backend el 8000).

![lambda](img/11.png)

**Flujo de comunicación:**

El usuario accede al frontend alojado en S3.

El frontend consume las APIs del backend a través del Load Balancer.

El backend consulta RDS para operaciones CRUD de usuarios y tareas.

Para la gestión de archivos, el frontend invoca directamente a API Gateway, que ejecuta las funciones Lambda para interactuar con S3.

##### 1.2 Arquitectura en Azure

La arquitectura en Azure es equivalente a la de AWS, utilizando los servicios análogos de la plataforma.

![Arquitectura Azure](img/AAzure.png)

**Capa de Presentación (Frontend)**

Azure Blob Storage (Contenedor Estático): Se aloja la misma aplicación web estática en un contenedor con habilitación de sitio web estático.

Nombre del contenedor: practica2Semi1A1s2026paginawebg6

![lambda](img/a.png)

![lambda](img/c.png)

**Capa de Lógica de Negocio (Backend)**

2 máquinas virtuales (Azure VM):

VM Node.js: Servidor backend en Node.js.

VM Python: Servidor backend en Python.

![lambda](img/e.png)


Azure Load Balancer: Distribuye el tráfico entre las dos VMs, asegurando alta disponibilidad.

![lambda](img/f.png)

**Capa de Datos**

Azure SQL Database (o MySQL flexible): Base de datos administrada que almacena la información de la aplicación (usuarios, tareas, referencias a archivos).

Azure Blob Storage (Contenedor de Archivos): Almacena los archivos subidos por los usuarios.

Nombre del contenedor: practica2semi1A1s2026Archivosg6

![lambda](img/b.png)

**Capa Serverless**

Azure Functions: Funciones serverless que gestionan la carga de archivos.

![lambda](img/g.png)

UploadImage: Función en Python/C# para subir imágenes.

UploadTextFile: Función para subir archivos de texto.

![lambda](img/h.png)

Azure API Management: Expone y gestiona los endpoints de las Azure Functions, proporcionando capa de seguridad, throttling y documentación.
![lambda](img/j.png)


**Seguridad**

Azure Active Directory (opcional): Para gestión de identidades.

Grupos de Seguridad (NSG): Las VMs cuentan con reglas de red que restringen el acceso solo a los puertos necesarios.

Managed Identities: Se utilizan identidades administradas para que las funciones y VMs accedan a Blob Storage de forma segura sin credenciales explícitas.

**Flujo de comunicación:**

El usuario accede al frontend alojado en Blob Storage (sitio web estático).

El frontend consume las APIs del backend a través del Azure Load Balancer.

El backend interactúa con Azure SQL Database para las operaciones de datos.

Para archivos, el frontend se comunica con Azure API Management, que redirige a las Azure Functions correspondientes para subir archivos al Blob Storage.

### 2. Usuarios IAM

### 1. Usuario 1

**Politica 1**

Estas son las politicas de acceso para el Usuario 1, que tiene permisos limitados para interactuar con los servicios necesarios para el funcionamiento de la aplicación:

![lambda](img/16.png)

### 3. Servicios utilizados
Esta sección detalla los servicios específicos utilizados en cada plataforma, describiendo su función dentro de la arquitectura y cómo se integran para lograr el objetivo de la aplicación.

#### 3.1 **AWS**

##### 3.1.1 Bucket S3 (Frontend)
El bucket S3 se configuró para alojar la aplicación web estática. Se habilitó la opción de "Static Website Hosting" y se aplicaron políticas de acceso público para permitir que los usuarios puedan acceder al sitio web sin autenticación.

![S3](img/1.png)

Los archivos compilados del frontend (HTML, CSS, JS) se subieron a este bucket, y se configuró el bucket para que sirva estos archivos como un sitio web estático. Esto permite que los usuarios puedan acceder a la aplicación simplemente ingresando la URL del bucket.

![S3](img/2.png)

##### 3.1.2 Bucket S3 (Archivos)
El segundo bucket S3 se utilizó para almacenar los archivos subidos por los usuarios, como imágenes y archivos de texto. Cada archivo subido es público y accesible mediante una URL única.

![S3](img/3.png)

Para alojar los archivos se crearon dos carpetas dentro del bucket: "images" para las imágenes y "files" para los archivos de texto. Esto ayuda a organizar los archivos y facilita su gestión.

Las politicas utilizadas para este bucket permiten que cualquier usuario pueda subir archivos, pero solo los usuarios autorizados pueden eliminar o modificar los archivos existentes, aplicando el principio de mínimo privilegio.

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "AllowPublicRead",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::practica2semi1b1s2026archivosg6/*"
        }
    ]
}
```


##### 3.1.3 IAM (Usuarios y Políticas)
En AWS IAM se crearon usuarios específicos para cada componente de la arquitectura, con políticas de acceso limitadas según el principio de mínimo privilegio.

![lambda](img/15.png)

##### 3.1.4 EC2 (Node.js)
Está instancia EC2 aloja el servidor backend desarrollado en Node.js. Se configuró con las dependencias necesarias para ejecutar la aplicación, como Node.js, npm y cualquier otra librería requerida.

![ec2](img/12.png)

##### 3.1.5 EC2 (Python)
Esta instancia EC2 aloja el servidor backend desarrollado en Python. Se configuró con Python, pip y las librerías necesarias para ejecutar la aplicación.

![ec2](img/13.png)

##### 3.1.6 Elastic Load Balancer (ELB)
El ELB se configuró para distribuir el tráfico entrante entre las dos instancias EC2 (Node.js y Python). Esto asegura que si una instancia falla, la otra puede seguir atendiendo las solicitudes, mejorando la disponibilidad de la aplicación.

![ELB](img/5.png)


#### 3.2 **Microsoft Azure**

##### 3.2.1 Blob Storage (Frontend)

##### 3.2.2 Blob Storage (Archivos)

##### 3.2.3 Managed Identities / Azure AD

##### 3.2.4 Virtual Machine (Node.js)

##### 3.2.5 Virtual Machine (Python)

##### 3.2.6 Azure Load Balancer

##### 3.2.7 Network Security Groups (NSG)

##### 3.2.8 Azure SQL Database

##### 3.2.9 Azure Functions (Serverless)

##### 3.2.10 API Management




#### 4. Conclusión: Diferencias entre AWS y Microsoft Azure

| Aspecto | AWS | Microsoft Azure | Análisis |
|---------|-----|-----------------|----------|
| **Nomenclatura y Conceptos** | S3 (Simple Storage Service), EC2 (Elastic Compute Cloud), RDS (Relational Database Service) | Blob Storage, Virtual Machines, Azure SQL Database | AWS utiliza nombres más técnicos y comerciales, mientras Azure emplea términos más descriptivos y cercanos al entorno Microsoft. |
| **Gestión de Identidades** | IAM (Identity and Access Management) con políticas JSON personalizadas | Managed Identities + Azure Active Directory | AWS IAM es más granular pero requiere mayor curva de aprendizaje. Azure integra mejor con entornos empresariales Microsoft. |
| **Hosting Estático** | S3 con configuración de "Static Website Hosting" | Blob Storage con "Static Website" habilitado | Ambos ofrecen funcionalidad similar, pero Azure requiere configurar manualmente la política de acceso público. |
| **Balanceo de Carga** | Elastic Load Balancer (ELB) con tipos: Application, Network, Classic | Azure Load Balancer (capa 4) y Application Gateway (capa 7) | AWS ofrece más opciones de balanceadores, Azure es más simple de configurar. |
| **Serverless** | Lambda + API Gateway | Azure Functions + API Management | Lambda tiene mayor adopción y ecosistema; Azure Functions integración nativa con Visual Studio y el ecosistema .NET. |
| **Base de Datos** | RDS (multi-engine: MySQL, PostgreSQL, etc.) | Azure SQL Database (SQL Server nativo) o MySQL Flexible | AWS RDS ofrece más variedad de motores; Azure destaca por su integración con SQL Server. |
| **Curva de Aprendizaje** | Más empinada, requiere entender conceptos como VPC, subnets, IAM roles | Más amigable para desarrolladores familiarizados con el ecosistema Microsoft | AWS es más complejo pero altamente personalizable; Azure es más intuitivo para entornos empresariales. |
| **Documentación** | Muy extensa pero dispersa | Bien estructurada y consistente | Ambas plataformas cuentan con documentación completa, aunque AWS tiene más recursos comunitarios. |
| **Precios y Facturación** | Modelo por hora, con calculadora de costos detallada | Modelo por minuto, con opciones de reserva | Ambos son competitivos, pero AWS ofrece más flexibilidad en instancias spot; Azure tiene descuentos por licencias Microsoft existentes. |
| **Seguridad y Redes** | VPC (Virtual Private Cloud) con control total de subnets y routing | Azure Virtual Network con grupos de seguridad (NSG) | AWS ofrece mayor control granular; Azure simplifica la configuración de redes. |
| **Integración con Herramientas** | AWS CLI, SDKs para múltiples lenguajes | Azure CLI, PowerShell, integración nativa con Visual Studio | Azure tiene mejor integración con herramientas Microsoft; AWS es más agnóstico y multiplataforma. |

