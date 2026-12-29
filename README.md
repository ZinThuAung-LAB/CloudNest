# CloudNest

A personal cloud file management application built with Node.js, Express, PostgreSQL, and Prisma.

CloudNest allows users to upload, organize, manage, and share files through a simple web interface.

## Features

- User registration, login, and logout
- Secure authentication with Passport.js
- Personal file dashboard
- Create, rename, and delete folders
- Nested folder organization
- File uploads and downloads
- File deletion and renaming
- Search, sorting, and file type filtering
- File type and extension validation
- 10 MB maximum file size per upload
- 100 MB storage limit per account
- Duplicate filename prevention within folders
- Share folders using public links
- Configurable share link expiration (1, 7, or 30 days)
- Responsive user interface
- Session management with PostgreSQL

## Tech Stack

**Backend**

- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- Passport.js

**Frontend**

- EJS
- HTML
- CSS
- JavaScript

**Security and File Handling**

- Helmet
- CSRF Sync
- Express Rate Limit
- Multer
- Bcrypt.js
- Express Session

**Deployment**

- Render
- PostgreSQL

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL

### Installation

1. Clone the repository:

```bash
git clone https://github.com/ZinThuAung-LAB/CloudNest.git
```

2. Navigate into the project:

```bash
cd CloudNest
```

3. Install dependencies:

```bash
npm install
```

4. Create your environment file:

Copy `.env.example` to `.env` and configure the variables.

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME"
SESSION_SECRET="your-long-random-secret"
```

5. Generate the Prisma Client:

```bash
npx prisma generate
```

6. Run database migrations:

```bash
npx prisma migrate dev
```

7. Start the development server:

```bash
npm run dev
```

The application will be available at:

`http://localhost:3000`

## Environment Variables

| Variable         | Description                                             |
| ---------------- | ------------------------------------------------------- |
| `DATABASE_URL`   | PostgreSQL connection string                            |
| `SESSION_SECRET` | Secret used to sign session cookies                     |
| `NODE_ENV`       | Application environment (`development` or `production`) |

## Production Deployment

CloudNest is deployed using Render.

The production build command is:

```bash
npm install --include=dev && npx prisma generate && npx prisma migrate deploy
```

The start command is:

```bash
npm start
```

Configure the required environment variables in the Render dashboard.

**Storage note:** CloudNest currently stores uploaded files in the local `uploads/` directory. Render Free uses an ephemeral filesystem, so uploaded files may disappear after service restarts or redeployments. PostgreSQL records are stored separately.

## Project Structure

```text
CloudNest/
├── config/
├── controllers/
├── generated/
├── middleware/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── public/
│   ├── css/
│   └── js/
├── routes/
├── uploads/
├── views/
├── .env.example
├── .gitignore
├── app.js
├── db.js
├── package.json
├── prisma.config.ts
└── README.md
```

## License

This project was created for educational purposes as part of The Odin Project curriculum.
