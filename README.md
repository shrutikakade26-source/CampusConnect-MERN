
# CampusConnect – College Event & Club Management System

CampusConnect is a MERN stack web application designed to simplify college event management. It allows students to explore campus events and register for them, while administrators can securely manage events and student registrations.

## Features

### Student Features
- View available college events.
- Search events by title or venue.
- Filter events by category and status.
- Register for events using name and email.
- View event details.

### Admin Features
- Secure admin login using JWT authentication.
- Create, view, edit and delete events.
- Manage student registrations.
- Delete student registrations.
- Access dashboard summary cards.
- Protected admin operations using authentication middleware.

### Validation and Security
- Frontend and backend event validation.
- Valid calendar date checking.
- Upcoming events cannot have past dates.
- Completed and Cancelled events allow valid dates.
- Centralized error handling.
- Password verification using bcrypt.
- JWT-based authentication with token expiration.
- Protected admin routes.

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI |
| Vite | Frontend development and build |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database modeling |
| JavaScript | Application logic |
| CSS | Styling |
| JWT | Authentication |
| bcrypt | Password hashing |

## Project Structure

```text
CampusConnect-MERN/
│
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── styles.css
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── utils/
│   │   └── server.js
│   ├── tests/
│   └── package.json
│
└── README.md
```

## Requirements

- Node.js 18 or later
- MongoDB Community Server running locally, or MongoDB Atlas
- npm

## Installation and Setup

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd CampusConnect-MERN
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` and configure the required environment variables, including your MongoDB connection and admin authentication settings.

Start the backend:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Frontend Setup

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

Create a client/.env file using client/.env.example. Set VITE_API_URL=http://localhost:5000/api for local development.

## Authentication and Authorization

- Administrators log in through the admin login interface.
- The backend verifies the admin password using bcrypt.
- Successful login generates a JWT with a limited validity period.
- Protected backend routes verify the Bearer token and admin role.
- Event creation, updating and deletion require admin authentication.
- Student registration and public event browsing do not require admin login.

## Event Validation Rules

- Event titles, venues, categories, dates and statuses are validated.
- Invalid calendar dates are rejected.
- Upcoming events must have today's date or a future date.
- Completed and Cancelled events can have any valid calendar date.
- Frontend and backend validation are designed to follow consistent rules.

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/login` | Public |
| GET | `/api/health` | Public |
| GET | `/api/events` | Public |
| GET | `/api/events/:id` | Public |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/register` | Public |

Admin endpoints require a valid Bearer JWT.

## Running Backend Tests

From the `server` directory:

```bash
npm test
```

The backend validation test suite currently passes **20 tests**.

## Production Build

From the `client` directory:

```bash
npm run build
```

The frontend production build has been verified successfully.

## Future Improvements

- Automated integration tests for authentication and API routes.
- Improved accessibility and user experience.
- Deployment to a cloud hosting platform.

## Author

Developed as a MERN stack project to demonstrate full-stack web development, REST API development, database integration, validation and authentication.
