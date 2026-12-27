# AI-Powered Email Ticketing System

A web application that integrates Gmail with an AI-powered ticketing system to help teams manage customer support emails.

## Features
- Gmail integration to import incoming emails.
- AI-powered email classification and priority assignment.
- Automatic ticket summaries and suggested replies.
- Admin and agent roles with role-based access control.
- Ticket assignment, filtering, and status management.

## Tech Stack
- **Backend:** Laravel, PHP
- **Frontend:** React, TypeScript
- **Database:** PostgreSQL
- **AI:** Gemini API
- **Integration:** Gmail API

## Getting Started

### Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Configure your database, Gemini API key, and Google OAuth credentials in `.env`.

```bash
php artisan migrate
php artisan db:seed
php artisan serve
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### Gmail Synchronization

Connect your Gmail account through:

```text
http://localhost:8000/api/gmail/connect
```
