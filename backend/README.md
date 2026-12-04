# Cashly Backend

The backend API for **Cashly**, a personal expense tracker application. It provides authentication, user management, transaction management, category management, and password reset functionality.

## Technologies

- **NestJS** – Backend framework
- **TypeScript** – Programming language
- **PostgreSQL** – Relational database
- **TypeORM** – Database ORM
- **JWT** – Authentication
- **Passport** – Authentication strategy
- **bcrypt** – Password hashing
- **Resend** – Password reset emails
- **Jest** – Unit testing

## Features

- User registration and login
- JWT-based authentication
- Password hashing and secure password verification
- Forgot password and password reset through email
- User profile management
- Transaction management (income and expenses)
- Category management
- User-specific transaction and category data
- Input validation and exception handling
- Automated unit tests

## Project Structure

```text
backend/
├── src/
│   ├── auth/
│   │   ├── dto/
│   │   ├── email/
│   │   ├── guards/
│   │   └── strategies/
│   ├── categories/
│   │   └── dto/
│   ├── common/
│   │   └── filters/
│   ├── transactions/
│   │   └── dto/
│   ├── users/
│   ├── app.module.ts
│   ├── app.controller.ts
│   ├── app.service.ts
│   └── main.ts
├── test/
├── .env
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js (v22 or later recommended)
- npm
- PostgreSQL

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd personal-expense-tracker/backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the backend root directory:

```env
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_postgres_username
DB_PASSWORD=your_postgres_password
DB_DATABASE=cashly

JWT_SECRET=your_secure_jwt_secret

RESEND_API_KEY=your_resend_api_key
FRONTEND_URL=http://localhost:5173
```

Replace the placeholder values with your actual configuration.

**Important:** Never commit your `.env` file or expose your API keys and database credentials.

### 4. Create the database

Create a PostgreSQL database named:

```sql
CREATE DATABASE cashly;
```

In development, TypeORM synchronization is enabled to synchronize entity changes with the database schema. For production, use database migrations.

### 5. Run the application

Start the development server:

```bash
npm run start:dev
```

The backend API will be available at:

```text
http://localhost:3000/api
```

## Available Scripts

| Command              | Description                              |
| -------------------- | ---------------------------------------- |
| `npm run start:dev`  | Start development server with watch mode |
| `npm run start`      | Start the application                    |
| `npm run build`      | Build the application                    |
| `npm run start:prod` | Run the production build                 |
| `npm test`           | Run unit tests                           |
| `npm run test:cov`   | Run tests with coverage                  |
| `npm run test:e2e`   | Run end-to-end tests                     |

## Testing

Run all unit tests:

```bash
npm test
```

Run tests with coverage:

```bash
npm run test:cov
```

Build the backend:

```bash
npm run build
```

### Current Test Results

- Test suites: 12 passed
- Tests: 71 passed
- Statement coverage: 76%

## Environment and Security

- Passwords are hashed before being stored.
- JWT is used to protect authenticated routes.
- Password reset tokens are hashed before being stored.
- Password reset links expire after 15 minutes.
- Environment variables are used for sensitive configuration.

## Frontend Integration

The frontend communicates with this API using Axios.

Default frontend URL:

```text
http://localhost:5173
```

Default backend API URL:

```text
http://localhost:3000/api
```

## License

This project is developed for educational and portfolio purposes.
