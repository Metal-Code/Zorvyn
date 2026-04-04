# Zorvyn - Finance Dashboard Backend

A backend system for a finance dashboard that supports financial record management, user role management, and analytics. Built with Node.js, Express, and MongoDB.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Role Based Access Control](#role-based-access-control)
- [API Endpoints](#api-endpoints)
- [Assumptions and Decisions](#assumptions-and-decisions)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB (Atlas) |
| ODM | Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Hashing | bcryptjs |
| Module System | ES Modules |

---

## Project Structure

```
src/
├── config/
│   └── db.js                       # MongoDB connection
├── controllers/
│   ├── auth.controller.js          # Register, login, logout, current user
│   ├── user.controller.js          # User management
│   ├── record.controller.js        # Financial record CRUD
│   └── dashboard.controller.js     # Summary and analytics
├── middleware/
│   ├── auth.middleware.js          # JWT verification
│   └── role.middleware.js          # Role based access control
├── models/
│   ├── user.model.js               # User schema with auth methods
│   └── financialRecord.model.js    # Financial record schema
├── routes/
│   ├── auth.routes.js
│   ├── user.routes.js
│   ├── record.routes.js
│   └── dashboard.routes.js
├── utils/
│   ├── ApiError.js                 # Custom error class
│   ├── ApiResponse.js              # Standard response format
│   └── asyncHandler.js            # Async error wrapper
├── app.js                          # Express app setup
└── index.js                        # Server entry point
```

---

## Getting Started

### Prerequisites

- Node.js v18 or above
- A MongoDB Atlas account (free tier works)

### Installation

1. Clone the repository

```bash
git clone https://github.com/yourusername/zorvyn.git
cd zorvyn
```

2. Install dependencies

```bash
npm install
```

3. Create a `.env` file in the root directory and add the required variables (see Environment Variables section below)

4. Start the development server

```bash
npm run dev
```

The server will start on the port specified in your `.env` file.

---

## Environment Variables

Create a `.env` file in the root of the project with the following variables:

```env
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net
PORT=6000
CORS_ORIGIN=*
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRY=7d
NODE_ENV=development
```

| Variable | Description |
|---|---|
| MONGODB_URL | MongoDB Atlas connection string without the database name |
| PORT | Port the server runs on |
| CORS_ORIGIN | Allowed origin for CORS, use * for development |
| JWT_SECRET | Secret key used to sign JWT tokens |
| JWT_EXPIRY | Token expiry duration |
| NODE_ENV | Set to production when deploying |

---

## Role Based Access Control

The system supports three roles. Access is enforced at the middleware level on every protected route.

| Action | Viewer | Analyst | Admin |
|---|---|---|---|
| Register and Login | Yes | Yes | Yes |
| View financial records | Yes | Yes | Yes |
| Filter financial records | Yes | Yes | Yes |
| View basic dashboard summary | Yes | Yes | Yes |
| View trends and analytics | No | Yes | Yes |
| View category breakdown | No | Yes | Yes |
| Create financial records | No | No | Yes |
| Update financial records | No | No | Yes |
| Delete financial records | No | No | Yes |
| View all users | No | No | Yes |
| Update user roles | No | No | Yes |
| Update user status | No | No | Yes |

### How It Works

Two middleware functions handle all access control:

- `verifyJWT` runs on every protected route and validates the token
- `authorizeRoles(...roles)` checks whether the authenticated user's role is permitted to perform the action

```
Request → verifyJWT → authorizeRoles → Controller
```

---

## API Endpoints

Base URL: `http://localhost:6000/api/v1`

All protected routes require an `Authorization: Bearer <token>` header.

---

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /auth/register | Public | Register a new user |
| POST | /auth/login | Public | Login and receive a token |
| POST | /auth/logout | All roles | Logout and clear token cookie |
| GET | /auth/me | All roles | Get currently logged in user |

#### Register Request Body
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "VIEWER"
}
```

#### Login Request Body
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

---

### Users

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /users | Admin | Get all users |
| GET | /users/:id | Admin | Get a user by ID |
| PATCH | /users/:id/role | Admin | Update a user's role |
| PATCH | /users/:id/status | Admin | Activate or deactivate a user |

#### Update Role Request Body
```json
{
  "role": "ANALYST"
}
```

#### Update Status Request Body
```json
{
  "status": "INACTIVE"
}
```

---

### Financial Records

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /records | Admin | Create a new record |
| GET | /records | All roles | Get all records with optional filters |
| GET | /records/:id | All roles | Get a single record by ID |
| PATCH | /records/:id | Admin | Update a record |
| DELETE | /records/:id | Admin | Delete a record |

#### Create Record Request Body
```json
{
  "amount": 5000,
  "type": "INCOME",
  "category": "Salary",
  "date": "2026-04-01",
  "notes": "Monthly salary credit"
}
```

#### Supported Filter Query Parameters

| Parameter | Example | Description |
|---|---|---|
| type | ?type=INCOME | Filter by INCOME or EXPENSE |
| category | ?category=Salary | Filter by category (case insensitive) |
| startDate | ?startDate=2026-01-01 | Records from this date |
| endDate | ?endDate=2026-04-30 | Records up to this date |

Filters can be combined:
```
GET /records?type=EXPENSE&startDate=2026-01-01&endDate=2026-04-30
```

---

### Dashboard

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /dashboard/summary | All roles | Total income, expenses, and net balance |
| GET | /dashboard/trends | Analyst, Admin | Monthly income and expense trends |
| GET | /dashboard/categories | Analyst, Admin | Breakdown of totals by category and type |
| GET | /dashboard/recent | All roles | Last 10 financial records |

#### Summary Response Example
```json
{
  "totalIncome": 15000,
  "totalExpense": 6000,
  "netBalance": 9000,
  "incomeCount": 3,
  "expenseCount": 4,
  "totalRecords": 7
}
```

#### Trends Response Example
```json
[
  {
    "year": 2026,
    "month": 3,
    "income": 5000,
    "expense": 2000,
    "net": 3000
  },
  {
    "year": 2026,
    "month": 4,
    "income": 10000,
    "expense": 4000,
    "net": 6000
  }
]
```

---

## Assumptions and Decisions

**Role assignment during registration**
Any role can be assigned at registration time for testing convenience. In a production system, all users would register as VIEWER by default and an admin would promote them.

**Admin self protection**
An admin cannot change their own role or deactivate their own account. This prevents accidental lockout.

**Financial records linked to creator**
Every financial record stores a reference to the user who created it via the `createdBy` field.

**Validation and business logic in controllers**
Validation and business logic are handled within the controllers rather than being split into separate service and validation layers. This was a deliberate decision to keep the codebase simple and readable given the scope of the project. In a larger production system these would be separated into dedicated service and validation layers.

**Token delivery**
The JWT token is returned both in the response body and set as an HTTP-only cookie. This supports both cookie-based clients and header-based API clients.

**Soft user management**
Users are not deleted from the system. Instead their status is set to INACTIVE which blocks their access while preserving data integrity and record history.

**MongoDB over PostgreSQL**
MongoDB was chosen for its flexibility and ease of setup. The dashboard aggregation queries are handled using MongoDB's aggregation pipeline which is well suited for this type of analytical summarization.