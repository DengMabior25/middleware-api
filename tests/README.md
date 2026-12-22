
# Library Management REST API

## Project Description

A REST API built using Node.js, Express.js, Prisma ORM, and MySQL.
It manages books, members, borrowing, and returning books.

## Features

1. Authentication middleware.
2. Book borrowing.
3. Book returning.
4. Maintenance mode.
5. Maximum of 3 active loans per member.
6. Role-based permissions.
7. Automated API testing with Supertest.

## Maintenance Mode

When MAINTENANCE=true, all requests except GET /health
receive HTTP 503 with a Retry-After header.

## Loan Limit Design Decision

The maximum loan limit is implemented in the service layer
rather than middleware.

This is because the loan limit is a business rule that requires
checking the number of active loans in the database.

Keeping this logic in the service makes it reusable and keeps
database operations and business rules together.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Health check |
| POST | /api/books/:id/borrow | Borrow a book |
| POST | /api/books/:id/return | Return a book |

## HTTP Status Codes

- 200: Book returned successfully.
- 201: Book borrowed successfully.
- 401: Authentication required.
- 403: Permission denied.
- 404: Book or active loan not found.
- 409: Loan limit reached or book unavailable.
- 503: Maintenance mode.

## Testing

Run automated tests:

npm test

Tests use Supertest and Jest.
