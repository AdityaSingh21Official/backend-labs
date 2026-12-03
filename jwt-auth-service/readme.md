# jwt-auth-service

A standalone authentication API: register, login, and protected profile routes using JWT.

## Stack

Node.js, Express, MySQL (mysql2), Redis, bcryptjs, jsonwebtoken

## What it does

- `POST /auth/register` creates an account (bcrypt hashed, 409 on duplicate email)
- `POST /auth/login` verifies credentials and returns a 1-hour JWT
- `GET /me` returns the logged-in user's profile
- `PUT /me` updates the username
- `PUT /me/password` changes the password (requires the old one)
- Auth middleware reads `Authorization: Bearer <token>` and returns 401 if invalid or expired
- Redis-based login attempt limiting (429 after too many tries)
- Password hash is never returned in responses
- Consistent `{ data, message, error }` response shape

## Run it

```bash
npm install
# .env: DB_HOST, DB_USERNAME, DB_PASSWORD, DB_NAME, JWT_SECRET, PORT
# make sure MySQL and Redis (127.0.0.1:6379) are running
node index.js
```

## Example flow

```bash
curl -X POST http://localhost:4320/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"alex","email":"alex@x.com","password":"Strong@123"}'

curl -X POST http://localhost:4320/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alex@x.com","password":"Strong@123"}'

curl http://localhost:4320/me -H "Authorization: Bearer <token>"
```

## Known gaps / TODO

- Normalize email to lowercase
- Same error for unknown email and wrong password (prevent user enumeration)
- Global error handler and rate limiting by IP
- `.env.example`
- Old JWTs stay valid after a password change (stateless tokens)
