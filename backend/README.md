# DocuScan Authentication Backend

Django + DRF + SimpleJWT + PostgreSQL (Neon) authentication service.

## Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements\development.txt
Copy-Item .env.example .env
```

Set `DJANGO_SECRET_KEY` and your Neon PostgreSQL `DATABASE_URL` in `.env`, then create migrations and migrate:

```powershell
python manage.py makemigrations accounts
python manage.py migrate
python manage.py create_initial_admin --interactive
python manage.py runserver
```

## API Endpoints

- `GET  /api/v1/auth/csrf/` — Issue CSRF cookie
- `POST /api/v1/auth/register/` — Register `USER` (sets HttpOnly refresh cookie)
- `POST /api/v1/auth/login/` — Login `USER` or `ADMIN` (sets HttpOnly refresh cookie)
- `POST /api/v1/auth/logout/` — Blacklist refresh token & clear cookie (CSRF protected)
- `POST /api/v1/auth/token/refresh/` — Rotate refresh cookie & return new access token (CSRF protected)
- `GET  /api/v1/auth/me/` — Get authenticated user profile
- `PATCH /api/v1/auth/me/` — Update `full_name`
- `POST /api/v1/auth/change-password/` — Change password & invalidate refresh tokens
- `GET  /api/v1/admin/me/` — Protected `ADMIN`-only endpoint

## Run Automated Tests (Isolated In-Memory SQLite)

```powershell
python manage.py test apps.accounts --settings=config.settings.testing
```

