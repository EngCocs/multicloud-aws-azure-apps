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

![Arquitectura](img/Arquitectura.jpeg)

### 2. Usuarios IAM

### 2.1 Usuario IAM Manejo de Bucket para imagenes, Translate, api gateway

![Usuario IAM](img/IAMJENS.png)

![Usuario IAM](img/iam2.png)

![Permisos IAM Jens](img/PermisosJens.png)


### 3. Servicios Utilizados

#### 3.1 Buckets de S3

##### 3.1.1 Bucket para imagenes

![Bucket de imagenes](img/BucketImagenes.png)

![Evidencia de Fotos de perfil en bucket](img/FotosPerfil.png)


##### 3.1.2 Bucket para Frontend

#### 3.3 Base de Datos

#### 3.4 Aplicacion Web

#### 3.5 Funciones Lambda

##### 3.5.1 Funcion Lambda para Proceso de imagenes

![Lambda Para imagenes](img/FuncionesLambda.png)

![Codigo Imagen](img/FuncionImagen.png)

##### 3.5.2 Funcion para Traduccion 

![Traductor](img/Traductor.png)

##### 3.5.3 Funcion Lambda para el lex

![Usuario IAM](img/lambdalex.png)

![Usuario IAM](img/lamblex.png)

#### 3.6 Pool Cognito

![Usuario IAM](img/cognito.png)

#### 3.7 Configuración Amazon Flex

![Usuario IAM](img/lex.png)

![Usuario IAM](img/lex2.png)

#### 3.8 Check LoadBalancer

