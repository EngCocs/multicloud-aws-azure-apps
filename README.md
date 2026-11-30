# Suite de Aplicaciones Cloud-Native y Arquitecturas Multi-Cloud (AWS y Azure)

![AWS](https://img.shields.io/badge/AWS-232F3E?style=flat-square&logo=amazonaws&logoColor=white)
![Microsoft Azure](https://img.shields.io/badge/Microsoft_Azure-0078D4?style=flat-square&logo=microsoftazure&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

## Resumen ejecutivo

Repositorio multi-proyecto de arquitectura en la nube que agrupa tres aplicaciones full-stack desplegadas en AWS y Microsoft Azure —una red social con servicios cognitivos y chat en tiempo real, un gestor de tareas y archivos multi-cloud y un catálogo de cine— junto con módulos dedicados a balanceo de carga y funciones serverless.

## Índice de módulos y subproyectos

| Módulo | Descripción | Stack principal |
| :--- | :--- | :--- |
| [Semi-Social](./Proyecto) | Red social cloud-native en AWS con chat en tiempo real (Socket.IO), autenticación gestionada, reconocimiento facial, traducción de publicaciones, chatbot conversacional y procesamiento de imágenes serverless. | Flask, Socket.IO, React, TypeScript, PostgreSQL (RDS), AWS (Cognito, Rekognition, Translate, Lex, Lambda, S3) |
| [TaskFlow + CloudDrive](./Practica2) | Gestor de tareas y almacenamiento de archivos implementado en paralelo sobre **AWS** y **Azure**, con backends duales intercambiables en Python y Node.js, balanceo de carga y capa serverless para archivos. | FastAPI, Express, React, TypeScript, PostgreSQL, AWS (EC2, ELB, S3, RDS, Lambda, API Gateway), Azure (VMs, Blob Storage, Load Balancer, Functions, API Management) |
| [CloudCinema](./Practica_1) | Plataforma de catálogo de películas y listas personalizadas con backends equivalentes en Flask y Node.js/Express, almacenamiento de pósters en S3 y despliegue balanceado en AWS. | Flask, Express, React, PostgreSQL, AWS (EC2, S3, RDS, ELB), Docker Compose |
| [API Serverless de Estudiantes](./Tarea3) | API REST serverless implementada sobre Azure Functions en Node.js y consumida desde un cliente React + TypeScript. | Azure Functions, Express, React, TypeScript |
| [APIs de Health-Check y Balanceo](./HojaDeTrabajo1) | Servicios ligeros en Node.js (Express) y Python (Flask) con endpoints `/check` e `/info` para validación de balanceo de carga entre instancias. | Node.js (Express), Python (Flask) |

## Arquitectura del sistema

```mermaid
flowchart TB
    subgraph AWS["Arquitectura en AWS"]
        direction LR
        S3F["Frontend Estático (Amazon S3)"] --> ELB["Load Balancer (ELB)"]
        ELB --> EC2N["EC2 Backend (Node.js / Express)"]
        ELB --> EC2P["EC2 Backend (Python / Flask / FastAPI)"]
        EC2N --> RDS["Amazon RDS (PostgreSQL)"]
        EC2P --> RDS
        S3F --> APIGW["API Gateway"]
        APIGW --> LMB["AWS Lambda (Imágenes / Texto / Bot)"]
        LMB --> S3M["Amazon S3 (Media Storage)"]
        EC2P --> AI["AWS Cognito, Rekognition, Translate & Lex"]
    end

    subgraph Azure["Arquitectura en Microsoft Azure"]
        direction LR
        AZF["Frontend Estático (Blob Storage)"] --> ALB["Azure Load Balancer"]
        ALB --> VMN["Azure VM (Node.js / Express)"]
        ALB --> VMP["Azure VM (Python / FastAPI)"]
        VMN --> AZDB["PostgreSQL / Azure SQL"]
        VMP --> AZDB
        AZF --> APIM["Azure API Management"]
        APIM --> AZFN["Azure Functions"]
        AZFN --> AZB["Azure Blob Storage (Archivos)"]
    end
```

## Stack tecnológico

| Categoría | Tecnologías |
| :--- | :--- |
| **Amazon Web Services (AWS)** | EC2, S3, RDS, ELB, IAM, AWS Lambda, API Gateway, Amazon Cognito, Amazon Rekognition, Amazon Translate, Amazon Lex (`boto3`, `@aws-sdk/client-s3`) |
| **Microsoft Azure** | Azure VMs, Blob Storage (`azure-storage-blob`), Azure Load Balancer, Azure Functions (`@azure/functions`), Azure API Management |
| **Backend** | Python (Flask, Flask-SocketIO, FastAPI, SQLAlchemy), Node.js (Express 5, Multer) |
| **Frontend** | React 19, TypeScript / JavaScript, Vite, Tailwind CSS, Socket.IO Client |
| **Datos & Contenedores** | PostgreSQL (`psycopg2`, `pg`), MySQL (`mysql2`), Docker Compose |

## Mi rol y contribuciones

* Desarrollo completo de los backends en Node.js y Express con PostgreSQL y AWS S3 para *CloudCinema* y *TaskFlow + CloudDrive*, además del microservicio Node.js para pruebas de balanceo de carga.
* Configuración y despliegue de la arquitectura equivalente en Microsoft Azure (VMs, Blob Storage, Load Balancer) e implementación del servicio serverless con Azure Functions.
* Integración de servicios administrados y de IA en AWS para *Semi-Social* (Amazon Cognito, AWS Lambda, Amazon Rekognition y Amazon Lex) en las capas de backend y frontend.

## Documentación técnica detallada

* **Semi-Social:** [Manual Técnico y Arquitectura AWS](./Proyecto/Doc/Doc.md) · [Guía de Endpoints de la API](./Proyecto/backend/endpoints.md)
* **TaskFlow + CloudDrive:** [Manual Técnico Multi-Cloud (AWS y Azure)](./Practica2/Doc/Manual.md)
* **CloudCinema:** [Manual Técnico y Arquitectura](./Practica_1/Documentation/ManualTecnico.md)
* **API Serverless de Estudiantes:** [Guía de ejecución Azure Functions](./Tarea3/README.md)

## Guía rápida de instalación y ejecución local

1. Copia la plantilla `.env.example` hacia el módulo que desees ejecutar y completa tus credenciales de base de datos y nube:

   ```bash
   cp .env.example .env
   ```

2. Ejecución por módulo:
   * **CloudCinema (`Practica_1`):**

     ```bash
     cd Practica_1
     docker compose up --build
     ```

   * **Semi-Social (`Proyecto`):**

     ```bash
     cd Proyecto/backend && pip install -r requirements.txt && python run.py
     cd Proyecto/frontend && npm install && npm run dev
     ```

   * **TaskFlow + CloudDrive (`Practica2` — AWS o Azure):**

     ```bash
     cd Practica2/Azure/backend_python && pip install -r requirements.txt && python main.py
     cd Practica2/Azure/bakend_node && npm install && npm start
     cd Practica2/Azure/frontend && npm install && npm run dev
     ```

   * **API Serverless (`Tarea3`):**

     ```bash
     cd Tarea3/backend && npm install && func start
     cd Tarea3/frontend && npm install && npm run dev
     ```
