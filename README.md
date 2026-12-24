# Equipment Tracker

A full-stack web application for managing equipment inventory with secure user authentication, real-time updates, and persistent database storage.

## Overview

Equipment Tracker allows users to manage their equipment records through a clean and responsive dashboard. Each user has access only to their own equipment data, and changes are synchronized across multiple browser sessions using WebSockets.

## Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Equipment Management:** Create, view, update, and delete equipment records.
- **User Data Isolation:** Users can access only their own equipment.
- **Real-Time Updates:** WebSockets synchronize equipment changes across browser sessions.
- **Dashboard:** Summary cards showing equipment statistics.
- **Input Validation:** Validates equipment details and registration data.
- **Database Persistence:** Stores user and equipment information in PostgreSQL.
- **Loading Indicators:** Provides feedback during API operations.
- **Toast Notifications:** Displays success and error messages.
- **Responsive Design:** Works across desktop, tablet, and mobile screens.
- **Docker Support:** Runs the application using Docker Compose.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Real-time Communication | WebSockets |
| Containerization | Docker, Docker Compose |

## Architecture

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
          SQLAlchemy ORM
                 |
                 v
             PostgreSQL
```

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

Install the following:

- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd equipment-tracker
```

### 2. Configure environment variables

Create a `.env` file using the example:

```bash
copy .env.example .env
```

Update the `.env` file with your own credentials:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_database_password
POSTGRES_DB=equipment_db
SECRET_KEY=your_long_random_secret
```

Use strong, unique values for your database password and secret key. Never commit your `.env` file.

### 3. Start the application

Run:

```bash
docker compose up -d --build
```

Docker Compose will start the frontend, backend, and PostgreSQL database.

### 4. Access the application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| Swagger API Docs | http://localhost:8000/docs |

Register a new account and log in to start managing equipment.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate and receive JWT |

### Equipment

| Method | Endpoint | Description |
|---|---|---|
| GET | `/equipment` | Retrieve user's equipment |
| POST | `/equipment` | Add equipment |
| PUT | `/equipment/{equipment_id}` | Update equipment |
| DELETE | `/equipment/{equipment_id}` | Delete equipment |

### WebSocket

The application uses an authenticated WebSocket connection to broadcast equipment changes to the relevant user's active sessions.

## Security

- Passwords are hashed before database storage.
- JWT tokens protect authenticated API endpoints.
- Equipment records are associated with individual users.
- Database queries enforce user-level access.
- Environment variables are used for sensitive configuration.
- Database backups and secret files are excluded from version control.

## Future Improvements

- Automated backend and frontend tests.
- Role-based access control.
- Equipment search and filtering.
- Deployment to a cloud platform.
- Database migration management.

## Author

**Sanuj R Krishna**

MCA Student | Aspiring Software Development Engineer

GitHub: https://github.com/sanujrkrishna

---

Built as a full-stack development project to explore backend APIs, database management, authentication, real-time communication, and containerization.