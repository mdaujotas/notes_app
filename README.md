# Notes Application

A full-stack note-taking application built with React and NestJS, featuring note creation, archiving, and categorization.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)

## Features

### Phase 1 (Completed)
- Create, edit, and delete notes
- Archive and unarchive notes
- View active notes
- View archived notes

### Phase 2 (Completed)
- Add/remove tags to notes
- Filter notes by tag

## Technology Stack

### Frontend
- **Framework**: React 18.2.0
- **Build Tool**: Vite 5.0.11
- **Language**: TypeScript 5.3.3
- **Routing**: React Router DOM 6.21.1
- **HTTP Client**: Axios 1.6.5

### Backend
- **Framework**: NestJS 10.3.0
- **Language**: TypeScript 5.3.3
- **ORM**: TypeORM 0.3.19
- **Database**: PostgreSQL
- **Validation**: class-validator 0.14.0

### Database
- **Type**: PostgreSQL (any recent version, tested with 14+)
- **ORM**: TypeORM with automatic synchronization in development

## Prerequisites

Before running this application, ensure you have the following installed:

| Tool | Version | Check Command |
|------|---------|---------------|
| Node.js | >= 18.0.0 | `node --version` |
| npm | >= 9.0.0 | `npm --version` |
| PostgreSQL | >= 12.0 | `psql --version` |

**PostgreSQL Configuration:**
- Default username: `postgres`
- Default password: `postgres`
- Database name: `notes_app`

## Installation & Setup

### Quick Start (Recommended)

1. **Clone the repository**
   ```bash
   cd /path/to/challenge
   ```

2. **Make the startup script executable**
   ```bash
   chmod +x start.sh
   ```

3. **Run the application**
   ```bash
   ./start.sh
   ```

   The script will:
   - Check all prerequisites
   - Create the PostgreSQL database (`notes_app`)
   - Install all dependencies for both frontend and backend
   - Start the backend server on port 3000
   - Start the frontend development server on port 5173
   - Open your browser automatically

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000/api


## Running the Application

### Using the Startup Script (Recommended)
```bash
./start.sh
```

### Stopping the Application
Press `Ctrl + C` in the terminal where the application is running.

### Manual Start

**Backend:**
```bash
cd backend
npm run start:dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## Deployment

This application is deployed and available online:

- **Live App**: [https://notes-frontend-two-ashy.vercel.app](https://notes-frontend-two-ashy.vercel.app)
- **Frontend**: Hosted on Vercel
- **Backend API**: Hosted on Render at `https://notes-backend-1e5k.onrender.com/api`
- **Database**: PostgreSQL on Render

## API Documentation

### Authentication

This application uses **JWT (JSON Web Token)** authentication to secure user data. Each user has their own isolated notes - you can only view and manage your own notes.

**Getting Started:**
1. Register a new account with a username, first name, last name, and password
2. Login with your credentials to receive an access token
3. The token is automatically stored and included in all API requests

**Security Features:**
- Passwords are hashed using bcrypt
- JWT tokens expire after 24 hours
- All `/notes` and `/tags` endpoints require authentication

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login and receive JWT token |

**Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "firstName": "John",
    "lastName": "Doe",
    "password": "securePassword123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "password": "securePassword123"
  }'
```

### Notes Endpoints

**Note:** All notes endpoints require authentication. Include the JWT token in the Authorization header:
```bash
Authorization: Bearer <your_token_here>
```

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/notes` | Get all active notes (user's own) |
| GET | `/notes/archived` | Get all archived notes (user's own) |
| GET | `/notes/:id` | Get a single note (user's own) |
| GET | `/notes/tag/:tagId` | Filter notes by tag (user's own) |
| POST | `/notes` | Create a new note |
| PUT | `/notes/:id` | Update a note (user's own) |
| DELETE | `/notes/:id` | Delete a note (user's own) |
| PATCH | `/notes/:id/archive` | Archive a note (user's own) |
| PATCH | `/notes/:id/unarchive` | Unarchive a note (user's own) |
| POST | `/notes/:id/tags/:tagId` | Add tag to note (user's own) |
| DELETE | `/notes/:id/tags/:tagId` | Remove tag from note (user's own) |

### Tags Endpoints

**Note:** All tags endpoints require authentication.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tags` | Get all tags |
| POST | `/tags` | Create a new tag |
| DELETE | `/tags/:id` | Delete a tag |

### Request/Response Examples

**Create Note:**
```bash
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token_here>" \
  -d '{"title": "My Note", "content": "Note content here"}'
```

**Response:**
```json
{
  "id": 1,
  "title": "My Note",
  "content": "Note content here",
  "archived": false,
  "createdAt": "2025-10-29T10:00:00.000Z",
  "updatedAt": "2025-10-29T10:00:00.000Z",
  "tags": []
}
```

## Project Structure

```
notes_app/
├── backend/                 # NestJS Backend Application
│   ├── src/
│   │   ├── main.ts         # Application entry point
│   │   ├── app.module.ts   # Root module
│   │   ├── database/       # Database configuration
│   │   │   └── database.module.ts
│   │   ├── auth/           # Authentication module
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── get-user.decorator.ts
│   │   ├── users/          # Users module
│   │   │   ├── users.service.ts
│   │   │   ├── users.module.ts
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   └── dto/
│   │   │       └── create-user.dto.ts
│   │   ├── notes/          # Notes module
│   │   │   ├── notes.controller.ts
│   │   │   ├── notes.service.ts
│   │   │   ├── notes.module.ts
│   │   │   ├── entities/
│   │   │   │   └── note.entity.ts
│   │   │   └── dto/
│   │   │       ├── create-note.dto.ts
│   │   │       └── update-note.dto.ts
│   │   └── tags/           # Tags module
│   │       ├── tags.controller.ts
│   │       ├── tags.service.ts
│   │       ├── tags.module.ts
│   │       ├── entities/
│   │       │   └── tag.entity.ts
│   │       └── dto/
│   │           └── create-tag.dto.ts
│   ├── .env.example        # Environment variables template
│   ├── package.json
│   ├── tsconfig.json
│   └── nest-cli.json
│
├── frontend/               # React Frontend Application
│   ├── src/
│   │   ├── main.tsx       # Application entry point
│   │   ├── App.tsx        # Root component
│   │   ├── components/    # Reusable components
│   │   │   ├── AuthModal.tsx
│   │   │   ├── Auth.css
│   │   │   ├── NoteCard.tsx
│   │   │   ├── NoteCard.css
│   │   │   ├── NoteForm.tsx
│   │   │   ├── NoteForm.css
│   │   │   ├── NoteList.tsx
│   │   │   └── NoteList.css
│   │   ├── context/       # React context
│   │   │   └── AuthContext.tsx
│   │   ├── hooks/         # Custom hooks
│   │   │   └── useAuth.ts
│   │   ├── pages/         # Page components
│   │   │   ├── ActiveNotes.tsx
│   │   │   ├── ActiveNotes.css
│   │   │   ├── ArchivedNotes.tsx
│   │   │   └── ArchivedNotes.css
│   │   ├── services/      # API services
│   │   │   └── api.ts
│   │   └── types/         # TypeScript types
│   │       ├── note.ts
│   │       └── auth.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── vercel.json        # Vercel deployment configuration
│   └── index.html
│
├── render.yaml            # Render deployment configuration
├── start.sh               # Local development startup script
├── cleanup.sh             # Cleanup script
├── CHALLENGE.md           # Original challenge requirements
└── README.md              # This file
```

## Author

This was made by Martín Daujotas.

## License

This project is created for evaluation purposes.
