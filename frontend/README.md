# TicketFlow frontend

The frontend is a React, TypeScript, and Vite application for the TicketFlow support workspace.

## Development

From this directory, install dependencies and start the development server:

```sh
npm install
npm run dev
```

The API origin defaults to `http://localhost:8000`. Set `VITE_API_URL` in the frontend environment when the Laravel API uses a different origin. Check the Laravel backend `.env.example` for the `FRONTEND_URL` used to return from Gmail OAuth.

Useful checks:

```sh
npm run build
npm run lint
```

## Application structure

- `src/app` contains providers and route configuration.
- `src/components/layout` contains the shared authenticated workspace shell.
- `src/features/tickets` contains the shared ticket list and details experience for both roles.
- `src/features/dashboard` summarizes tickets visible to the signed-in user.
- `src/features/gmail` contains the admin Gmail connection settings.
- `src/features/admin` contains agent account management.

The same ticket pages and types are used by admins and agents. The API scopes agent ticket results to their assignments; the frontend only hides role-specific actions for usability. Laravel policies and endpoint validation remain authoritative for access control.
