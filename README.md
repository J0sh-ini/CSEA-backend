# CSEA Event Management System — Backend

REST API backend for managing CSEA events and student registrations.

## Tech Stack

- **Runtime:** Node.js + Express
- **Database:** PostgreSQL
- **Auth:** JWT (jsonwebtoken) + bcryptjs
- **Validation:** express-validator
- **File Uploads:** multer

## Project Structure

```
├── server.js                          # Entry point
├── scripts/
│   └── setup.js                       # DB creation + admin seeding CLI
├── src/
│   ├── config/
│   │   └── db.js                      # PostgreSQL pool
│   ├── models/
│   │   └── index.js                   # Connection verification
│   ├── repositories/
│   │   ├── adminRepo.js               # Admin data access
│   │   ├── studentRepo.js             # Student data access
│   │   ├── eventRepo.js               # Event data access
│   │   └── registrationRepo.js        # Registration data access
│   ├── controllers/
│   │   ├── authController.js          # Register / Login / Admin Login / Profile
│   │   ├── eventController.js         # CRUD events + available events
│   │   └── registrationController.js  # Apply / Unapply / Stats
│   ├── middleware/
│   │   ├── auth.js                    # JWT verify + admin guard
│   │   └── validate.js                # express-validator result check
│   ├── validators/
│   │   ├── authValidators.js          # Auth input rules
│   │   ├── eventValidators.js         # Event input rules
│   │   └── registrationValidators.js  # Registration input rules
│   └── routes/
│       ├── authRoutes.js
│       ├── eventRoutes.js
│       └── registrationRoutes.js
├── uploads/                           # Event images
├── .env.example
└── README.md
```

[postman Collection ](https://joshiniyan006-88227.postman.co/workspace/d7b50c8d-ac09-4f7d-8fa4-f9cc22953d98/collection/56700114-a9d76ddd-e230-4387-8fdb-4ae065954b12?action=share&source=copy-link&creator=56700114)

## Setup

### 1. Clone & Install

```bash
git clone <repo-url>
cd csea-backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env #For linux
copy .env.example .env #For windows
# Edit .env with your PostgreSQL credentials and JWT secret
```

### 3. Initialise Database & Create First Admin

```bash
npm run setup
```

This will:
1. Create the PostgreSQL database (if it doesn't exist)
2. Create all tables (`admins`, `students`, `events`, `registrations`)
3. Prompt you for the first admin's **email** and **password**
4. Seed the `admins` table so only those accounts can receive admin privileges

### 4. Add More Admins (any time)

```bash
npm run add-admin
```

### 5. Run the Server

```bash
npm run dev    # development (nodemon)
npm start      # production
```

Server starts at `http://localhost:3000`.

---

## Database Schema

### admins

| Column     | Type         | Constraints |
| ---------- | ------------ | ----------- |
| email      | VARCHAR(100) | **PK**      |
| password   | VARCHAR(255) | NOT NULL    |
| created_at | TIMESTAMP    | DEFAULT NOW |

### students

| Column              | Type         | Constraints                                                |
| ------------------- | ------------ | ---------------------------------------------------------- |
| registration_number | VARCHAR(20)  | **PK** (composite)                                         |
| college             | VARCHAR(150) | **PK** (composite)                                         |
| department          | VARCHAR(150) | NOT NULL                                                   |
| year                | INT          | NOT NULL, CHECK 1–5                                        |
| email               | VARCHAR(100) | UNIQUE, NOT NULL, format `20XXXXXXXX@student.annauniv.edu` |
| contact_no          | VARCHAR(15)  | NOT NULL                                                   |
| password            | VARCHAR(255) | NOT NULL (bcrypt hash)                                     |
| created_at          | TIMESTAMP    | DEFAULT NOW                                                |

### events

| Column      | Type         | Constraints |
| ----------- | ------------ | ----------- |
| event_id    | SERIAL       | **PK**      |
| event_name  | VARCHAR(250) | NOT NULL    |
| date        | DATE         | NOT NULL    |
| time        | TIME         | NOT NULL    |
| image       | VARCHAR(500) | nullable    |
| description | TEXT         | nullable    |
| created_at  | TIMESTAMP    | DEFAULT NOW |

### registrations

| Column              | Type         | Constraints                       |
| ------------------- | ------------ | --------------------------------- |
| registration_number | VARCHAR(20)  | **PK** (composite), FK → students |
| college             | VARCHAR(150) | **PK** (composite), FK → students |
| event_id            | INT          | **PK** (composite), FK → events   |
| registered_at       | TIMESTAMP    | DEFAULT NOW                       |

---

## API Reference

### Auth

| Method | Endpoint                | Auth   | Description          |
| ------ | ----------------------- | ------ | -------------------- |
| POST   | `/api/auth/register`    | —      | Register a student   |
| POST   | `/api/auth/login`       | —      | Student login (JWT)  |
| POST   | `/api/auth/admin/login` | —      | Admin login (JWT)    |
| GET    | `/api/auth/profile`     | Bearer | View own profile     |

**Register body:**
```json
{
  "registration_number": "2024103521",
  "college": "CEG",
  "department": "CSE",
  "year": 3,
  "email": "sample@email.com",
  "contact_no": "9876543210",
  "password": "secret123"
}
```

**Student login body:**
```json
{
  "email": "sample@email.com",
  "password": "secret123"
}
```

**Admin login body:**
```json
{
  "email": "admin@example.com",
  "password": "adminpass"
}
```

### Events

- `GET /api/events` returns upcoming events from today onward for any authenticated user.
- `GET /api/events/all` returns all events and is restricted to admins from the `admins` table.
- All request-body and URL validation rules are centralized in the validators layer under [src/validators](src/validators).

| Method | Endpoint            | Auth   | Description                                |
| ------ | ------------------- | ------ | ------------------------------------------ |
| GET    | `/api/events`       | Bearer | Available (upcoming) events — all users    |
| GET    | `/api/events/all`   | Admin  | All events (including past) — admin only   |
| GET    | `/api/events/:id`   | Bearer | Get event by ID                            |
| POST   | `/api/events`       | Admin  | Create event                               |
| PUT    | `/api/events/:id`   | Admin  | Update event                               |
| DELETE | `/api/events/:id`   | Admin  | Delete event                               |

**Create/Update** supports `multipart/form-data` with an `image` file field, or JSON with an `image` URL string.

### Registrations

| Method | Endpoint                                           | Auth   | Description                        |
| ------ | -------------------------------------------------- | ------ | ---------------------------------- |
| POST   | `/api/registrations/events/:event_id`              | Bearer | Register for an event              |
| DELETE | `/api/registrations/events/:event_id`              | Bearer | Unregister from an event           |
| GET    | `/api/registrations/my`                            | Bearer | View own registered events         |
| GET    | `/api/registrations/all`                           | Admin  | View all registrations             |
| GET    | `/api/registrations/events/:event_id/participants` | Admin  | View participants for an event     |
| GET    | `/api/registrations/events/:event_id/stats`        | Admin  | Event stats (by year/dept/college) |

---

## Roles

| Role      | Source        | Capabilities                                                                 |
| --------- | ------------- | ---------------------------------------------------------------------------- |
| **admin** | `admins` table (seeded via CLI) | Full event CRUD, view all registrations, event statistics |
| **student** | Self-registration via API     | Browse upcoming events, apply/unapply, view own registrations  |

## Error Response Format

```json
{
  "success": false,
  "message": "Description of the error",
  "errors": [{ "field": "email", "message": "Valid email is required." }]
}
```


# Images
## Codebase
![image1](public/code-images/image1.png)
![image2](public/code-images/image2.png)
![image3](public/code-images/image3.png)
![image4](public/code-images/image4.png)
![image5](public/code-images/image5.png)
![image6](public/code-images/image6.png)
![image7](public/code-images/image7.png)
![image8](public/code-images/image8.png)
![image9](public/code-images/image9.png)
![image10](public/code-images/image10.png)
![image11](public/code-images/image11.png)

## Postman
![image1](public/postman-images/image1.png)
![image2](public/postman-images/image2.png)
![image3](public/postman-images/image3.png)
![image4](public/postman-images/image4.png)
![image5](public/postman-images/image5.png)
![image6](public/postman-images/image6.png)
![image7](public/postman-images/image7.png)
![image8](public/postman-images/image8.png)
![image9](public/postman-images/image9.png)
![image10](public/postman-images/image10.png)
![image11](public/postman-images/image11.png)
![image12](public/postman-images/image12.png)