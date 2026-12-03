# rest-crud-fundamentals

A REST API practicing the basics of backend: routing, CRUD, validation and status codes.

## Stack

Node.js, Express, MySQL (mysql2), dotenv

## What it does

- Full CRUD on a resource (create, list, get one, update, delete)
- Filter by tag (`?tag=python`) and search by title (`?search=react`)
- Input validation middleware with proper 4xx responses
- Parameterized queries (SQL injection safe) and a connection pool
- Layered structure: routes, controller, middleware, db

## Run it

```bash
npm install
# create a .env with DB_HOST, DB_USERNAME, DB_PASSWORD, DB_NAME, PORT
node index.js
```

## Example

```bash
curl -X POST http://localhost:4500/bookmarks \
  -H "Content-Type: application/json" \
  -d '{"title":"Node docs","url":"https://nodejs.org","tags":["node"]}'
```

## TODO

- Pagination and duplicate-URL prevention
- Global error handler
- Cleaner, consistent validation messages
