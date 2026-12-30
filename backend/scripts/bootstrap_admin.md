# Bootstrapping the Initial Admin Account

Set these variables in `backend/.env` (or your shell session) — never commit real credentials:

```env
INITIAL_ADMIN_NAME=Your Admin Name
INITIAL_ADMIN_EMAIL=admin@yourdomain.com
INITIAL_ADMIN_PASSWORD=use-a-strong-unique-password
```

Then run:

```powershell
python manage.py create_initial_admin
```

Or run interactively (password input is hidden):

```powershell
python manage.py create_initial_admin --interactive
```

