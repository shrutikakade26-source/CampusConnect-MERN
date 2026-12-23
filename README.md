# CampusConnect – College Event & Club Management System

CampusConnect is a MERN stack web application designed to simplify college event management. It allows students to explore campus events and register for them, while administrators can securely manage events and student registrations.

## Features

### Student Features
- View available college events.
- Search events by title or venue.
- Filter events by category and status.
- Register for events using name and email.
- View event details.
- View registration counts for individual events and   total registrations across all events.
- Public visitors can see counts but cannot access individual student names or email addresses.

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
└── CODE0_DEVELOPMENT.md
```

## Application Architecture

CampusConnect follows a client-server architecture.

### Architecture Overview

```text
        STUDENT / ADMIN
               |
               v
       REACT FRONTEND
         (Vite + CSS)
               |
               v
        API COMMUNICATION
          (REST API)
               |
               v
       EXPRESS + NODE.JS
               |
       -------------------
       |        |        |
       v        v        v
   AUTH     VALIDATION  ERROR
 MIDDLEWARE   UTILITY  HANDLER
       |        |        |
       -------------------
               |
               v
         MONGOOSE MODELS
               |
               v
           MONGODB
```

### Main Components

- **Frontend:** React components handle the user interface, event browsing, admin operations and student registration.
- **API Layer:** Communicates with the backend using HTTP requests.
- **Backend:** Express.js handles API routes and application logic.
- **Authentication:** JWT middleware protects administrator operations.
- **Validation:** Validates incoming event data before processing.
- **Database:** MongoDB stores event information and student registrations through Mongoose.
- **Error Handling:** Centralized middleware handles backend errors.

## Requirements

- Node.js 18 or later
- MongoDB Community Server running locally, or MongoDB Atlas
- npm

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/shrutikakade26-source/CampusConnect-MERN.git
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
```

Create a `client/.env` file using `client/.env.example`.

Set the following variable for local development:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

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
| DELETE | `/api/events/:id/registrations/:registrationId` | Admin |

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

## Known Limitations

- Student registration does not require individual student accounts or login.
- The application currently runs locally and has not been deployed to a cloud hosting platform.
- Automated integration and end-to-end tests for complete user workflows are future improvements.

## AI Development Experience – Code0

Code0, a VS Code AI development extension, was used during the development process to review the application, identify potential issues and improve code quality.

### Code0 Development Activities

**1. Backend Architecture and Security Review**
- Used Code0 to review Express routes, Mongoose models, validation utilities and error-handling middleware.
- Independently examined the backend implementation and authentication protections.
- Outcome: Identified security considerations, validation gaps and opportunities to improve backend maintainability.

**2. Frontend Functionality and UI Review**
- Used Code0 to review React components, API communication and frontend functionality.
- Independently tested the application's main workflows.
- Outcome: Identified potential improvements in state management, loading states, error feedback and accessibility.

**3. Validation and Authentication Review**
- Used Code0 to examine frontend and backend validation consistency and authentication/authorization implementation.
- Independently tested event date and status validation, admin login and protected operations.
- Outcome: Reviewed validation rules and identified additional edge cases and authentication tests worth considering.

**4. Backend Testing and Edge-Case Review**
- Used Code0 to assess the existing backend validation tests and identify missing test scenarios.
- Independently ran the backend test suite.
- Outcome: Identified opportunities for additional route-level, authentication and edge-case testing. The existing backend test suite passed 20 tests.

### Independent Verification

Code0 was used as an assistance and review tool. Its suggestions were evaluated independently. Application behavior, backend tests and frontend production build were checked separately.

Code0 did not automatically make the final implementation changes; development decisions and verification were handled independently.

## Author

**Shruti Dattatray Kakade**

GitHub: https://github.com/shrutikakade26-source

## Screenshots

### Student Hub
![Student Hub](screenshots/Student%20Hub.png)

### Event Cards
![Event Cards](screenshots/Event%20cards.png)

### Admin Login
![Admin Login](screenshots/Admin%20Login.png)

### Admin Dashboard
![Admin Dashboard](screenshots/Admin%20Dashboard.png)

### Create Event
![Create Event](screenshots/Create%20Event.png)

### Edit Event
![Edit Event](screenshots/Edit%20Event.png)

### Student Registration
![Student Registration](screenshots/Student%20Registration.png)

### Registered Students
![Registered Students](screenshots/Registered%20Students.png)

### Filter Results
![Filter Result One](screenshots/Filter%20Result%20One.png)
![Filter Result Two](screenshots/Filter%20Result%20Two.png)

### MongoDB Database
![MongoDB Database](screenshots/MongoDB%20Database.png)
