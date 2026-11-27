<!-- markdownlint-disable -->

# Noted API Design

## Scope

The initial API supports authentication, account management, user and profile information, and notes. Social features such as viewing other users' notes, follows, likes, and saves are deferred.

### General Access Rules

1. Users must register before they can create notes. Registration assigns the `BASIC` role; users then log in to receive a JWT.
2. Requests to view, edit, or delete a user's own notes, tags, profiles, and account require a valid Bearer JWT with the `BASIC` role. Tags are part of a note; they do not have separate endpoints.
3. Only users with the `ADMIN` role may call `GET /users`, `GET /users/{userId}`, and `GET /users/{userId}/profile`.
4. Notes are owner-only in this version. Public/follower visibility and access to another user's notes are deferred.

### A. Authentication & Account Management:

| Endpoint         | Method | Purpose                                                | Request Body / Params                                 | Error Responses                                                        | Success Response                                                                                                                                                                              |
| ---------------- | ------ | ------------------------------------------------------ | ----------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/auth/register` | POST   | Create a `BASIC` user account                          | `email`, `username`, `password`                       | `400 Bad Request`, `409 Conflict`                                      | `201 Created` + `{ data: { user: { id, username, email, role, createdAt, updatedAt }}, meta: { requestId }}`                                                                                  |
| `/auth/login`    | POST   | Verify credentials and issue access and refresh tokens | `email`, `password`                                   | `400 Bad Request`, `401 Unauthorized`                                  | `200 OK` + `{ data: { accessToken, tokenType: "Bearer", expiresIn, user: { id, username, email, role, createdAt, updatedAt }}, meta: { requestId }}`; refresh token set in an HttpOnly cookie |
| `/auth/refresh`  | POST   | Rotate the refresh token and issue a new access token  | Refresh-token cookie                                  | `401 Unauthorized`                                                     | `200 OK` + same access-token envelope as login; rotated refresh token set in an HttpOnly cookie                                                                                               |
| `/auth/logout`   | POST   | Revoke the current refresh token and clear its cookie  | Refresh-token cookie                                  | `401 Unauthorized`                                                     | `204 No Content`                                                                                                                                                                              |
| `/users/account` | GET    | Retrieve the authenticated BASIC user's account        | N/A                                                   | `401 Unauthorized`, `403 Forbidden`                                    | `200 OK` + `{ data: { user: { id, username, email, role, createdAt, updatedAt }}, meta: { requestId }}`                                                                                       |
| `/users/account` | PATCH  | Update the authenticated BASIC user's account          | Fields to update (`email`, `username`, or `password`) | `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `409 Conflict` | `200 OK` + `{ data: { user: { id, username, email, role, createdAt, updatedAt }}, meta: { requestId }}`                                                                                       |
| `/users/account` | DELETE | Delete the authenticated BASIC user's account          | N/A                                                   | `401 Unauthorized`, `403 Forbidden`                                    | `204 No Content`                                                                                                                                                                              |

### B. User Information

| Endpoint          | Method | Purpose                                         | Request Body / Params | Error Responses                                                  | Success Response                                                                                 |
| ----------------- | ------ | ----------------------------------------------- | --------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `/users`          | GET    | Retrieve all users (ADMIN only)                 | N/A                   | `401 Unauthorized`, `403 Forbidden`, `500 Internal Server Error` | `200 OK` + `{ data: { users: [{id, username, profileImageUri }, {}, {}] }, meta: { requestId }}` |
| `/users/{userId}` | GET    | Get basic information about a user (ADMIN only) | N/A                   | `401 Unauthorized`, `403 Forbidden`, `404 Not Found`             | `200 OK` + `{ data: { user: { id, username, profileImageUri }}, meta: { requestId }}`            |

### C. Profiles

| Endpoint                  | Method | Purpose                                                        | Request Body / Params                                                                              | Error Responses                                                        | Success Response                                                                                                                                   |
| ------------------------- | ------ | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/users/{userId}/profile` | GET    | View a user's profile (ADMIN only)                             | N/A                                                                                                | `401 Unauthorized`, `403 Forbidden`, `404 Not Found`                   | `200 OK` + `{ data: { user: { username }, profile: { name, summary, bio, keywords, profileImageUri, createdAt, updatedAt }}, meta: { requestId }}` |
| `/users/profile`          | GET    | View the authenticated BASIC user's own profile                | N/A                                                                                                | `401 Unauthorized`, `403 Forbidden`, `404 Not Found`                   | `200 OK` + `{ data: { user: { username }, profile: { name, summary, bio, keywords, profileImageUri, createdAt, updatedAt }}, meta: { requestId }}` |
| `/users/profile`          | PUT    | Create or replace the authenticated BASIC user's profile       | Required: `name`, `summary`, `bio`, `keywords[]`, optionally `profileImage` or `resetProfileImage` | `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `409 Conflict` | `200 OK` + `{ data: { profile: { name, summary, bio, keywords, profileImageUri, createdAt, updatedAt }}, meta: { requestId }}`                     |
| `/users/profile`          | PATCH  | Update select fields on the authenticated BASIC user's profile | At least one of: `name`, `summary`, `bio`, `keywords[]`, `profileImage`, `resetProfileImage`       | `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `409 Conflict` | `200 OK` + `{ data: { profile: { name, summary, bio, keywords, profileImageUri, createdAt, updatedAt }}, meta: { requestId }}`                     |
| `/users/profile`          | DELETE | Delete the authenticated BASIC user's own profile              | N/A                                                                                                | `401 Unauthorized`, `403 Forbidden`, `404 Not Found`                   | `204 No Content`                                                                                                                                   |

### D. Notes

| Endpoint          | Method | Purpose                                                                                                                     | Request Body / Params                                         | Error Responses                                                         | Success Response                                                                                                                                                  |
| ----------------- | ------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/notes`          | POST   | Create a note as the authenticated BASIC user                                                                               | Required: `title`, `content`; Optional: `headerImage`, `tags` | `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `409 Conflict`  | `201 Created` + `{ data: { note: { id, title, content, headerImageUri, tags, createdAt, updatedAt }}, meta: { requestId } }`                                      |
| `/notes`          | GET    | List the authenticated BASIC user's own notes as summaries, newest first; an empty list is returned when they have no notes | Optional pagination; default order is `createdAt` descending  | `401 Unauthorized`, `403 Forbidden`                                     | `200 OK` + `{ data: { notes: [{ id, title, author: { id, username, profileImageUri }, headerImageUri, tags, createdAt }, {}, {}]}, meta: { requestId } }`         |
| `/notes/{noteId}` | GET    | Retrieve one of the authenticated BASIC user's notes, including its full content                                            | N/A                                                           | `401 Unauthorized`, `403 Forbidden`, `404 Not Found`                    | `200 OK` + `{ data: { note: { id, title, content, author: { id, username, profileImageUri }, tags, headerImageUri, createdAt, updatedAt }}, meta: { requestId }}` |
| `/notes/{noteId}` | PATCH  | Edit a note owned by the authenticated BASIC user                                                                           | Any of: `title`, `content`, `headerImage`, `tags`             | `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found` | `200 OK` + `{ data: { note: { id, title, author: { id, username, profileImageUri }, content, tags, headerImageUri, createdAt, updatedAt }}, meta: { requestId }}` |
| `/notes/{noteId}` | DELETE | Delete a note owned by the authenticated BASIC user                                                                         | N/A                                                           | `401 Unauthorized`, `403 Forbidden`, `404 Not Found`                    | `204 No Content`                                                                                                                                                  |

### E. Documentation

| Endpoint | Method | Purpose                                                                       | Request Body / Params | Error Responses             | Success Response                                                       |
| -------- | ------ | ----------------------------------------------------------------------------- | --------------------- | --------------------------- | ---------------------------------------------------------------------- |
| `/`      | GET    | General welcome message with instructions on how to get further documentation | N/A                   | `500 Internal Server Error` | `200 OK` + `{ data: { info: { welcomeMessage }}, meta: { requestId }}` |
| `/docs`  | GET    | API documentation (via Redocly)                                               | N/A                   | `500 Internal Server Error` | `200 OK` + Docs HTML                                                   |

### F. Health

| Endpoint        | Method | Purpose                  | Request Body / Params | Error Responses                                                          | Success Response                |
| --------------- | ------ | ------------------------ | --------------------- | ------------------------------------------------------------------------ | ------------------------------- |
| `/health`       | GET    | Check API status         | N/A                   | `500 Internal Server Error`                                              | `200 Ok` + `API is running`     |
| `/health/live`  | GET    | Check health of process  | N/A                   | `500 Internal Server Error`                                              | `200 Ok` + `Process is running` |
| `/health/ready` | GET    | Check database readiness | N/A                   | `503 Service Unavailable` + `Database or migrated schema is unavailable` | `200 Ok` + `Database is ready`  |

## API Contract and Conventions

### OpenAPI 3.2 YAML document

See the [OpenAPI document](./openapi.yaml)

### Conventions and Style Choices

- Path prefix => all endpoint paths are relative to the `/api/v1` prefix
- Data formats =>
  - For image uploads, utilize `multipart/form-data`
  - JSON requests and responses, via TypeBox and `@fastify/type-provider-typebox`
- Authentication => `POST /auth/login` returns a signed, short-lived JWT access token and sets an opaque refresh token in an `HttpOnly`, `Secure` cookie. Send the access token on protected requests as `Authorization: Bearer <accessToken>`. The JWT includes the user's identifier and role and is verified on every request.
- Refresh => `POST /auth/refresh` accepts the refresh-token cookie, rotates it, and returns a new access token. Store only a hash of each refresh token with its session and server-configured expiration. Reuse of a rotated/revoked token is rejected and revokes that token family.
- Logout => `POST /auth/logout` revokes the refresh token for the current device and clears its cookie. An already-issued access token remains usable until its short expiration; logout does not immediately revoke access tokens.
- Cookie security => refresh/logout endpoints authenticate with the refresh cookie, not the access JWT. Configure `SameSite` and CSRF protections for the deployed client/API origins.
- Authorization => newly registered accounts receive the `BASIC` role. Only `BASIC` users can access their own notes, embedded note tags, profiles, and accounts. Only `ADMIN` users can use the three user lookup endpoints listed above. A valid token with the wrong role receives `403 Forbidden`; missing or invalid/expired tokens receive `401 Unauthorized`.
- Role administration => `ADMIN` role assignment is managed outside the public API; registration never accepts a role from the client.
- Cross-user features => reading other users' notes, note visibility settings, follows, likes, saves, and Explore are deferred.
- Resource identifiers => Numeric IDs
- Single `content` field for Markdown note content

### HTTP Response Contract

- `201 Created`: New resource successfully created
- `200 OK`: Successful reads & updates
- `204 No Content`: Successful deletion of a resource
- `400 Bad Request`: Invalid input or malformed request data
- `401 Unauthorized`: Missing or invalid authentication when authentication is required
- `403 Forbidden`: Authenticated user does not have the role required for the operation
- `404 Not Found`: Resource not found or deliberately hidden because requester lacks access
- `409 Conflict`: Conflicting state, such as alread-registered email address
- `500 Internal Server Error`: Unexpected server failure
- `503 Service Unavailable`: Database service failure

## Response Envelopes

The goal of the following conventions are to create a predictable response structure and to give us room to add additional resources if necessary.

### 1. Successful Response Schema

Successful responses expect the following (general) shape for the response data:

```JSON
{
    "data": {},
    "meta": {
      "requestId": "req_xxxx"
    }
}
```

So, for example, a successful response for a `GET /users/:userId` request would be:

```JSON
{
  "data": {
    "user": {
      "id": 1,
      "username": "testuser",
      "email": "test@user.com",
      "role": "BASIC",
    }
  },
  "meta": {
    "requestId": "req_1234"
  }
}
```

### A. Always use `data` for successful responses

The contents of `data` should identify the resource being returned.

#### Examples

Single user:

```JSON
{
  "data": {
    "user": {}
  }
}
```

Single note:

```JSON
{
  "data": {
    "note": {}
  }
}
```

Multiple notes:

```JSON
{
  "data": {
    "notes": []
  }
}
```

### B. Reserve `meta` for information _about_ the response

For example:

```JSON
{
  "data": {
    "notes": []
  },
  "meta": {
    "requestId": "req_122354",
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45
    }
  }
}
```

Some useful future metadata might include:

- `requestId` for debugging and tracing requests
- `pagination` object with details for paginated collections
- `hasMore for determining whether additional results exist

_Note:_ `meta` is not the place for log information -- those belong on the backend (server). Instead, return identifiers and info that would be helpful to the client/developer in understanding the response.

### C. All persistent resources need a `createdAt` field, but only non-relationship resources need both a `createdAt` and `updatedAt` fields.

These fields will be created server side, automatically. However, they can be useful in responses in case the user wants to sort by creation date, recently updated, or to view a note created on a particular date or notes during a specific time range.

**Fields that need both:**

- Users
- Notes
- Profiles

So, to recap:

- Users, notes, and profiles include both `createdAt` and `updatedAt` fields.
- Successful responses will always be wrapped in a `{ data: {} }` envelope, and will have a `meta: {}` field containing relevant metadata (such as `requestId`) for the resource.

For example, instead of a response returning:

```JSON
{
  "userId": 1,
  "username": "testuser",
  "email": "test@email.com"
}
```

We would instead return:

```JSON
{
  "data": {
    "user": {
      "id": 1,
      "username": "testuser",
      "email": "test@email.com",
      "createdAt": "2026-01-01T12:00:00.000Z",
      "updatedAt": "2026-01-01T12:00:00.000Z"
    }
  },
  "meta": {
    "requestId": "req_123456"
  }
}
```

## Error Envelopes

Error envelopes will include an object which contains`error:` and `meta:` fields. The `error:` field will be an object that contains the following fields:

- `code` - The type of error (i.e. "NOT_FOUND" or "BAD_REQUEST")
- `message` - A slightly longer explanation string (i.e. "The requested resource could not be found.")
- `details` - An optional field that contains an object with further information about the error (if any further information exists). It's exact type is unknown. (optional)

The `meta` field will also be an object that contains the following fields:

- `requestId` - for debugging and tracing requests
- `pagination` - object with details about a paginated collection (optional)
- `filteredBy` - object with array of filters used in queries (optional)

So, for example, for an `HTTP/1.1 404 Not Found` error, we would return:

```JSON
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Note not found."
  },
  "meta": {
    "requestId": "req_1234"
  }
}
```

Or, a validation error could look like:

```JSON
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid fields.",
    "details": {
      "fields": {
        "password": "Must be at least 8 characters."
      }
    }
  },
  "meta": {
    "requestId": "req_123456"
  }
}
```
