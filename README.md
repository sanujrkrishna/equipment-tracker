# Equipment Tracker

A full-stack equipment inventory management application built with **React, FastAPI, and PostgreSQL**, featuring JWT authentication, real-time updates using WebSockets, and Docker-based deployment.

## Overview

Equipment Tracker is a web application that allows users to manage their equipment inventory through a clean, responsive dashboard.

Users can register, log in, and perform CRUD (Create, Read, Update, Delete) operations on their equipment records. Each user's data is securely isolated, and changes are synchronized across multiple browser sessions in real time using WebSockets.

The application is containerized using Docker Compose, making it easier to set up and run the entire system.

## Demo Video

Watch the application demonstration:

[Equipment Tracker - Demo Video](## Demo Video

Watch the application demonstration:

[Equipment Tracker - Demo Video](https://drive.google.com/file/d/1sRmxawS09R_uKNVGWOcyUeo_tXd4Z8s_/view?usp=sharing)
)

## Features

### Authentication and Security
- User registration and login.
- JWT-based authentication.
- Password hashing before database storage.
- Protected API endpoints.
- User-level data isolation.
- Secure access to individual equipment records.

### Equipment Management
- Add new equipment records.
- View equipment records in a dashboard.
- Update existing equipment details.
- Delete equipment records.
- Manage equipment status.
- Persistent storage using PostgreSQL.

### Real-Time Communication
- WebSocket-based real-time updates.
- Synchronizes equipment changes across multiple browser sessions.
- Updates connected sessions when equipment is added, modified, or deleted.
- User-specific WebSocket communication.

### Dashboard and User Experience
- Clean and responsive dashboard interface.
- Equipment statistics and summary cards.
- Loading indicators during API operations.
- Toast notifications for success and error messages.
- Form validation.
- Responsive layout for desktop, tablet, and mobile devices.

### Development and Deployment
- RESTful API architecture.
- SQLAlchemy ORM for database operations.
- Dockerfiles for frontend and backend.
- Docker Compose for running the complete application.
- Environment variables for configuration.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Password Security | Password Hashing |
| API Architecture | REST API |
| Real-Time Communication | WebSockets |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |

## System Architecture

```text
                  User
                   |
                   v
            React Frontend
                   |
           REST API / WebSocket
                   |
                   v
             FastAPI Backend
                   |
          Authentication / Routes
                   |
                   v
             SQLAlchemy ORM
                   |
                   v
              PostgreSQL
```

### Application Workflow

1. A user registers or logs in through the React frontend.
2. The FastAPI backend validates credentials and provides a JWT token.
3. The frontend uses the token to access protected API endpoints.
4. FastAPI processes equipment operations.
5. SQLAlchemy communicates with PostgreSQL to store and retrieve records.
6. WebSockets broadcast relevant equipment changes to the user's connected sessions.
7. The dashboard updates to reflect the latest equipment information.

## Project Structure

```text
equipment-tracker/
│
├── backend/
│   ├── routes/
│   │   └── equipment.py
│   ├── auth.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── websocket_manager.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── Dockerfile
│   └── package.json
│
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

Ensure Docker Desktop is running before starting the application.

### 1. Clone the Repository

```bash
git clone https://github.com/sanujrkrishna/equipment-tracker.git
cd equipment-tracker
```

### 2. Configure Environment Variables

Create a `.env` file using the example.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**

```bash
cp .env.example .env
```

Update `.env` with your configuration:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_database_password
POSTGRES_DB=equipment_db
SECRET_KEY=your_long_random_secret
```

Use strong, unique values for your database password and secret key.

**Important:** Never commit your `.env` file or expose real credentials on GitHub.

### 3. Build and Start the Application

Run the following command from the project root:

```bash
docker compose up -d --build
```

Docker Compose starts the frontend, backend, and PostgreSQL database.

To view container logs:

```bash
docker compose logs -f
```

### 4. Access the Application

| Service | URL |
|---|---|
| Frontend Application | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| Swagger API Documentation | http://localhost:8000/docs |

Register a new account and log in to start managing equipment.

### 5. Stop the Application

```bash
docker compose down
```

This stops and removes the containers while preserving the database volume.

To stop the application and delete its persisted database volume:

```bash
docker compose down -v
```

**Warning:** This second command permanently deletes the database volume and its stored data.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate and receive a JWT token |

### Equipment Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/equipment` | Retrieve the authenticated user's equipment |
| POST | `/equipment` | Add new equipment |
| PUT | `/equipment/{equipment_id}` | Update equipment details |
| DELETE | `/equipment/{equipment_id}` | Delete an equipment record |

### WebSocket

The application uses authenticated WebSocket connections to synchronize equipment changes across the relevant user's active browser sessions.

## Database Design

The application uses PostgreSQL for persistent storage.

- User records store authentication-related information.
- Equipment records store equipment details and are associated with their respective users.
- SQLAlchemy ORM handles database interactions.
- User-level access restrictions help prevent unauthorized access to other users' equipment.

## Security

- Password hashing before storing passwords.
- JWT-based authentication for protected routes.
- Authentication checks for equipment operations.
- User-level ownership validation for equipment records.
- Environment variables for sensitive configuration.
- Exclusion of environment files, database backups, and generated files from version control.

## Future Improvements

- Automated frontend and backend testing.
- Equipment search, sorting, and filtering.
- Role-based access control.
- Database migration management using Alembic.
- Cloud deployment.
- Improved monitoring and logging.

---

*Built as a full-stack development project to explore REST API development, database management, authentication, real-time communication, and containerization.*