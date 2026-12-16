# SkillSwap Backend

Spring Boot REST API for **SkillSwap, the student skill exchange platform**
(Java, Spring Boot, Spring Data JPA, Spring Security + JWT, MySQL, Maven).

## Requirements

- JDK 17 or newer
- MySQL 8.x
- No Maven install needed (the project includes the Maven wrapper)

## 1. Create the database and a dedicated MySQL user

Run in the MySQL Command Line Client (or MySQL Workbench), using your root account.
Replace `YourPasswordHere` with a new password (not your root password):

```sql
CREATE DATABASE IF NOT EXISTS skillswap_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'skillswap_user'@'localhost' IDENTIFIED BY 'YourPasswordHere';
GRANT ALL PRIVILEGES ON skillswap_db.* TO 'skillswap_user'@'localhost';
```

## 2. Set environment variables

Secrets are never stored in the code. The application reads these variables:

| Variable | Required | Meaning |
|---|---|---|
| `DB_USERNAME` | Yes | MySQL user, e.g. `skillswap_user` |
| `DB_PASSWORD` | Yes | That user's password |
| `JWT_SECRET` | Yes | Base64 text of at least 32 random bytes, used to sign login tokens |
| `DB_URL` | No | Overrides the default `jdbc:mysql://localhost:3306/skillswap_db...` |
| `CORS_ALLOWED_ORIGINS` | No | Allowed front-end origins, default `http://localhost:5173` |

Windows (PowerShell), then open a NEW terminal:

```powershell
setx DB_USERNAME skillswap_user
setx DB_PASSWORD "YourPasswordHere"
$b = New-Object byte[] 48; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); setx JWT_SECRET ([Convert]::ToBase64String($b))
```

Mac/Linux: add `export DB_USERNAME=...` lines to your shell profile.

## 3. Run

```
.\mvnw.cmd spring-boot:run        (Windows)
./mvnw spring-boot:run            (Mac/Linux)
```

The API starts on http://localhost:8081. Tables are created automatically on first start.

## API

All URLs start with `/api`. Everything except `/auth/*` and `/ping` needs the header
`Authorization: Bearer <token>`.

| Method | URL | Auth | Purpose |
|---|---|---|---|
| GET | `/ping` | No | Health check (includes database status) |
| POST | `/auth/register` | No | Create an account. Returns `{ token, user }` (201) |
| POST | `/auth/login` | No | Log in. Returns `{ token, user }` |
| GET | `/users/me` | Yes | My profile |
| PUT | `/users/me` | Yes | Update name, university, major, year, bio |
| GET | `/users?search=&type=ALL\|OFFERED\|WANTED` | Yes | Search other students by name, skill name or category |
| GET | `/users/{id}` | Yes | A student's public profile (no email) |
| GET | `/skills` | Yes | All skills on the platform |
| POST | `/users/me/skills` | Yes | Add a skill to my list: `{ skillName, category, type, level }` |
| DELETE | `/users/me/skills/{skillId}?type=OFFERED\|WANTED` | Yes | Remove a skill from my list |

Skill names are matched ignoring upper/lower case, so "python" and "Python" are one skill.
A student can list a skill only once (offered OR wanted, not both).
On first start a starter list of skills is added automatically.

| Method | URL | Auth | Purpose |
|---|---|---|---|
| GET | `/swaps/incoming` | Yes | Requests other students sent to me |
| GET | `/swaps/outgoing` | Yes | Requests I sent |
| POST | `/swaps` | Yes | Send a request: `{ receiverId, offeredSkillId, requestedSkillId, message }` |
| PUT | `/swaps/{id}/accept` | Yes | Receiver accepts a pending request |
| PUT | `/swaps/{id}/reject` | Yes | Receiver declines a pending request |
| PUT | `/swaps/{id}/cancel` | Yes | Requester cancels a pending request |
| PUT | `/swaps/{id}/complete` | Yes | Either student marks an accepted swap as completed |
| POST | `/swaps/{id}/reviews` | Yes | Review the other student: `{ rating 1-5, comment }` |
| GET | `/users/{id}/reviews` | Yes | Reviews about a student |

### Swap rules (enforced in the backend)

```
PENDING  --accept / reject-->  ACCEPTED / REJECTED     (only the RECEIVER)
PENDING  --cancel---------->   CANCELLED               (only the REQUESTER)
ACCEPTED --complete-------->   COMPLETED               (either of the two students)
```

- You cannot send a request to yourself.
- The skill you offer must be in your own "Can teach" list, and the skill you ask for must be in the other student's "Can teach" list.
- Only one identical PENDING request can exist at a time.
- Strangers get `404` for requests they are not part of; participants who try an action their role does not allow get `403`; actions that do not fit the current status get `409`.
- The other student's email (`contactEmail`) is only returned once a swap is accepted.
- Reviews: only the two students of a COMPLETED swap, each reviewing the other, once. The person being reviewed is never chosen by the caller.
- Two people changing the same request at the same moment cannot overwrite each other (optimistic locking, `409`).

### Errors

Every error has the same JSON shape (the React app shows `message`):

```json
{ "timestamp": "...", "status": 400, "error": "Bad Request",
  "message": "Password must be between 8 and 72 characters",
  "fieldErrors": { "password": "Password must be between 8 and 72 characters" } }
```

| Status | Meaning |
|---|---|
| 400 | Invalid input |
| 401 | Not logged in, bad token, or wrong email/password |
| 403 | Logged in but not allowed |
| 404 | Not found |
| 409 | Conflict (e.g. email already registered) |

## Demo data (optional)

To fill the app with 8 demo students, skills, swaps and reviews, set the environment variable
`SEED_DEMO_DATA=true` and restart. It runs once. Demo logins use the password `Demo@12345`, for
example `priya.verma@demo.edu`, `rohan.mehta@demo.edu`, `sara.khan@demo.edu`.
Set it back to `false` (or remove it) afterwards.

## Automated tests

```
.\mvnw.cmd test        (Windows)
./mvnw test            (Mac/Linux)
```

The tests in `src/test` check the swap permissions, status transitions and review rules using
fake repositories, so no database is needed. Delete the generated
`src/test/java/com/skillswap/SkillSwapApplicationTests.java` if it exists: it tries to start the
whole app and needs a database.

## Other settings

| Variable | Meaning |
|---|---|
| `SHOW_SQL=true` | Print every SQL statement (useful while learning) |
| `SEED_DEMO_DATA=true` | Create demo students (see above) |

`spring.jpa.hibernate.ddl-auto=update` creates and extends tables automatically. That is
convenient for development; for a real deployment switch to a migration tool such as Flyway.

## Security notes

- Passwords are hashed with BCrypt. Only the hash is stored and it is never returned by the API.
- Responses use DTO classes, never the database entity.
- The database password and JWT secret come from environment variables.
- Logout happens in the browser by deleting the token (the API keeps no sessions).

## Troubleshooting

| Message | Fix |
|---|---|
| `Could not resolve placeholder 'DB_USERNAME'` | Environment variables are not visible. Open a new terminal (or restart the IDE) after `setx`. |
| `JWT_SECRET must be Base64 text` / `at least 32 bytes` | Re-run the JWT_SECRET command above and open a new terminal. |
| `Access denied for user` | The password in `DB_PASSWORD` differs from the one in MySQL. |
| `Unknown database 'skillswap_db'` | Run the SQL in step 1. |
| `Communications link failure` | MySQL is not running. Start the MySQL service. |
| `Port 8080 was already in use` | Stop the other program, or set `server.port=8081`. |

## Project structure

```
src/main/java/com/skillswap/
  config/       Security and CORS configuration
  controller/   REST endpoints (HTTP in and out)
  dto/          Request and response shapes (what the JSON looks like)
  entity/       Classes that map to database tables (User, Skill, UserSkill, ExchangeRequest, Review)
  mapper/       Converts entities into response DTOs
  exception/    Custom errors and the global error handler
  repository/   Database access
  security/     JWT creation and the request filter
  service/      Business rules
src/main/resources/application.properties
src/test/java/...  Unit tests for the swap and review rules
```
