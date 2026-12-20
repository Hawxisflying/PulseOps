# PulseOps

Real-time API Monitoring and Incident Management Platform built using the MERN stack, TypeScript, Redis, BullMQ and Socket.IO.

PulseOps enables developers to monitor API availability, track response times, detect service failures and manage incidents through a centralized dashboard.

## Features

- Real-time API health monitoring
- Configurable monitoring intervals and request timeouts
- HTTP status code validation
- Automated background health checks
- Automatic incident detection and recovery tracking
- API uptime and response time analytics
- Interactive performance charts
- Real-time incident notifications
- Endpoint management with pause and resume functionality
- JWT-based authentication and user-specific data access
- SSRF protection for monitored URLs
- Responsive dashboard interface

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB, Mongoose |
| Background Processing | Redis, BullMQ |
| Real-time Communication | Socket.IO |
| Authentication | JWT, bcrypt |
| Data Visualization | Recharts |
| HTTP Client | Axios |

## System Architecture

```mermaid
flowchart TD
    A[React Dashboard] <-->|REST API| B[Express Server]
    A <-->|Socket.IO| B
    B <--> C[(MongoDB)]
    B --> D[Monitoring Scheduler]
    D --> E[Redis / BullMQ]
    E --> F[Monitoring Worker]
    F --> G[External APIs]
    F --> C
    F --> H[Incident Management]
    H --> C
    F --> B
```

## How It Works

1. Users register and configure API endpoints.
2. The scheduler identifies endpoints due for monitoring.
3. BullMQ distributes monitoring jobs to background workers.
4. Workers check API availability, HTTP status and response time.
5. Monitoring results are stored in MongoDB.
6. Incidents are automatically created when checks fail and resolved when services recover.
7. Socket.IO delivers live updates to the dashboard.

## Project Structure

```text
PulseOps/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── queues/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── workers/
│   │   └── server.ts
│   ├── tests/
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── .env.example
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB
- Redis

### Clone the Repository

```bash
git clone https://github.com/Hawxisflying/PulseOps.git
cd PulseOps
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure your MongoDB, Redis and JWT credentials.

```bash
npm run dev
```

Backend: http://localhost:5000

### Frontend Setup

Open a separate terminal.

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example`.

```bash
npm run dev
```

Frontend: http://localhost:5173

## Testing

Run backend automated tests:

```bash
cd backend
npm test
```

The project includes 13 automated URL validation tests covering public URLs, private network addresses, unsupported protocols and other SSRF-related restrictions.

Both frontend and backend builds have been successfully verified.

## Security

- Password hashing using bcrypt
- JWT-based authentication
- User-specific resource authorization
- API rate limiting
- Private network address restrictions
- DNS validation and address pinning
- Environment-based secret management

## Current Limitations

- Monitoring requires an active backend process.
- Notifications are currently delivered through the application.
- Uptime statistics are based on recorded monitoring checks.
- The application is a portfolio MVP and has not undergone a comprehensive production security audit.

## Future Enhancements

- Email and Slack notifications
- Team-based monitoring
- Public status pages
- Custom reporting
- Advanced monitoring analytics

## Author

**Hawaz Mohammed**

GitHub: https://github.com/Hawxisflying
