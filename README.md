# ShipTrack – Software Release & Incident Management Platform

ShipTrack is a web-based platform designed to manage software projects, releases, and incidents in one place.

## Features

- User Signup and Login
- Secure Password Hashing
- Session-based Authentication
- Project Management (Create, Read, Update, Delete)
- Release Management (Create, Read, Update, Delete)
- Incident Management (Create, Read, Update, Delete)
- User-specific Data Access
- Protected Dashboard
- PostgreSQL Database Integration

## Technologies Used

- Next.js
- TypeScript
- React
- Neon PostgreSQL
- Drizzle ORM
- bcryptjs
- jose
- Zod

## Installation

1. Clone the repository:

   ```bash
   git clone [GitHub Repository URL]
   ```

2. Open the project folder:

   ```bash
   cd shiptrack
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file in the project root.

5. Add the following environment variables:

   ```env
   DATABASE_URL=your_neon_database_url
   SESSION_SECRET=your_session_secret
   ```

6. Run the development server:

   ```bash
   npm run dev
   ```

7. Open http://localhost:3000 in your browser.

## Database

ShipTrack uses Neon PostgreSQL for storing user accounts, projects, releases, and incidents.

Drizzle ORM is used for database queries and migrations.

## Security

- Passwords are hashed using bcryptjs.
- Sessions use signed JWT tokens.
- Authentication is required for protected pages and APIs.
- Users can access only their own project-related records.
- Server-side validation is used for incoming data.
- Environment variables are excluded from Git.

## Environment Variables

See `.env.example` for the required environment variable names.

## Project Status

Academic semester project – under development.
