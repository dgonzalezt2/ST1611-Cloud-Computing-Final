# Proyecto Final de Computación en la Nube

## Descripción General

El proyecto es una aplicación web que permite visualizar una colección de recursos (libros en este caso). La aplicación ofrece:
- Vista principal (home) con listado de recursos
- Vista detallada de cada recurso seleccionado
- Funcionalidades de login y registro de usuarios
- Sección "Acerca de"
- Información de recursos almacenada en DynamoDB

## Arquitectura AWS

Este proyecto final de computación en la nube implementa la siguiente arquitectura en AWS:

### Componentes Principales

#### 1. **Máquinas Virtuales EC2 - Backend**
- Instancias EC2 que alojan la aplicación backend
- Desplegadas en una **red privada** por razones de seguridad
- Acceso controlado mediante **Bastion Host** (servidor salto) ubicado en una red pública

#### 2. **Elastic Load Balancer (ELB)**
- Distribuidor de carga para dirigir las peticiones HTTP
- Permite que las solicitudes lleguen a las máquinas del backend en la red privada
- Proporciona un único punto de entrada a la aplicación

#### 3. **Alta Disponibilidad**
- Backend desplegado en **dos zonas de disponibilidad** dentro de la región **us-east-1**
- Garantiza la continuidad del servicio ante fallos de zonas específicas

#### 4. **Amazon S3**
- Almacenamiento del contenido estático de la página web
- Distribuye assets (CSS, JavaScript, imágenes) de forma eficiente

#### 5. **Amazon SQS (Simple Queue Service)**
- Cola de mensajes que se activa cuando un usuario se registra en el sistema
- Desacopla el proceso de registro del envío de notificaciones
- Asegura que los eventos no se pierdan

#### 6. **AWS Lambda**
- Función serverless que consume mensajes de SQS
- Recibe el evento de registro del usuario
- Envía un correo electrónico de bienvenida al nuevo usuario mediante **Brevo**

## Flujo de Registro

```
Usuario se registra → Evento a SQS → Lambda procesa → Envío de email por Brevo
```

## Diagrama de Arquitectura

![Diagrama AWS](./Diagrama_aws.jpg)