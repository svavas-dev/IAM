
# IAM — Identity & Access Management

An independent backend service developed as part of a larger product ecosystem, designed to centralize identity management, authentication, and authorization across distributed services.

## Overview

IAM was built as the identity management layer of a microservices-based application architecture.

The service was responsible for providing a centralized approach to user identity, authentication, and access management, allowing other backend services to rely on a common identity layer.

Originally developed for an organizational product, this repository is now presented independently as an engineering portfolio project.

## Technical Stack

- **Runtime:** Node.js
- **Backend:** Express.js
- **Database:** MySQL
- **ORM:** Sequelize
- **Authentication:** JSON Web Tokens (JWT)
- **API Design:** REST

## Engineering Highlights

- Developed a centralized identity management service within a distributed backend architecture.
- Implemented authentication and authorization workflows.
- Structured relational data models and database interactions using Sequelize and MySQL.
- Built backend APIs to support communication between independent services.
- Designed the service to function as a shared identity layer across the application ecosystem.

## Architecture Context

IAM was developed as one of the backend services within a larger microservices ecosystem, alongside:

- **PIS (Project Initiation Service):** Responsible for project registration and initiation workflows.
- **TMS (Task Management Service):** Responsible for task lifecycle management and execution workflows.

IAM served as the identity layer supporting the broader application architecture.

## Project Status

**Deployment:** Inactive

The service was originally developed and maintained as part of an organizational product. Its production deployment and associated infrastructure are currently inactive.

This repository is maintained independently for engineering documentation and portfolio demonstration.

## Author

**Nitya Dixit**

Backend Engineering | System Design | Microservices
