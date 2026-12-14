# MERN Employee Records — Docker Compose

A small full-stack employee-records application built with MongoDB, Express, React and Node.js. The stack is containerized with Docker Compose and uses a production build of the React frontend served by Nginx.

The application demonstrates a browser-based CRUD workflow backed by an Express REST API and MongoDB.

## Architecture

```mermaid
flowchart TD
    U[Browser] -->|HTTP :5173| N[Nginx serving React build]
    N -->|VITE_API_BASE_URL| A[Express API :5050]
    A -->|MongoDB driver| M[(MongoDB)]
    M --- V[(Persistent Docker volume)]
```

The browser calls the API through the configured `VITE_API_BASE_URL`. Docker Compose starts MongoDB first, waits for its health check, then starts the API and frontend.

## Technology

- React 18 and Vite
- Node.js 20 and Express
- MongoDB 7
- Docker and Docker Compose
- Nginx for static frontend hosting

## Features

- List employee records.
- Create an employee record.
- Edit an existing record.
- Delete a record.
- Validate API request fields and MongoDB ObjectIds.
- Health endpoint at `/health`.
- Configurable API URL and CORS allow-list.
- Persistent MongoDB data using a named Docker volume.

## Run locally with Docker Compose

Requirements: Docker Engine and the Docker Compose plugin.

From the repository root:

```bash
docker compose up --build
```

Open:

- Frontend: http://localhost:5173
- API health: http://localhost:5050/health
- API records: http://localhost:5050/record

To stop the stack:

```bash
docker compose down
```

To remove the local MongoDB data volume as well:

```bash
docker compose down --volumes
```

**Warning:** removing volumes deletes the local database records created by this demo.

## Configuration

The frontend API URL is set at image build time because Vite embeds `VITE_*` variables into the static bundle.

For a different host or deployment environment:

```bash
VITE_API_BASE_URL=https://api.example.com docker compose build frontend
docker compose up -d
```

Set `CORS_ORIGINS` to a comma-separated list of allowed browser origins when needed. The local default is `http://localhost:5173`.

The MongoDB URI and database name are configurable with `MONGO_URI` and `MONGO_DB_NAME`. The Compose example intentionally uses an unauthenticated MongoDB container for local development only.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health check |
| GET | `/record` | List records |
| GET | `/record/:id` | Retrieve one record |
| POST | `/record` | Create a record |
| PATCH | `/record/:id` | Update record fields |
| DELETE | `/record/:id` | Delete a record |

A record requires non-empty string values for `name`, `position` and `level`. Updates may include one or more of those fields.

## Repository layout

```text
.
├── .github/workflows/ci.yml
├── docker-compose.yaml
├── mern/
│   ├── backend/
│   │   ├── db/connection.js
│   │   ├── routes/record.js
│   │   ├── Dockerfile
│   │   └── server.js
│   └── frontend/
│       ├── src/
│       ├── Dockerfile
│       └── nginx.conf
└── README.md
```

## CI checks

GitHub Actions validates pull requests and pushes to the `compose` branch:

- Backend dependency installation and JavaScript syntax checks.
- Frontend dependency installation and Vite production build.
- Docker Compose configuration validation.

The workflow does not publish images or deploy cloud infrastructure.

## Security and limitations

- The API validates required fields and malformed record IDs.
- CORS is restricted to configured origins rather than allowing every origin.
- The backend runs as the non-root `node` user in its container.
- MongoDB is not published on a host port by default.
- The local MongoDB example has no authentication and is not suitable for production.
- The API has no user authentication or authorization. Do not expose it to the public internet with real employee data.
- The frontend API URL is a public build-time setting, not a secret.
- No TLS, production database authentication, backups, rate limiting or deployment automation is configured here.

## Validation status

The configuration and application code have been updated, but Docker builds and live CRUD tests have not yet been run in this environment. CI results will be checked before this PR is considered ready.

## Author

Jane Obikwelu
