# Estates — Real Estate Management System

A full-stack web application for managing real estate listings with role-based access control.


---

## Features

- User Registration and Login
- JWT Authentication & Authorization
- Role-Based Access Control (Admin, Owner, User)
- Property Listing Management
- Property Image Upload
- Google Maps Integration
- Property Search and Browsing
- Admin Dashboard
- Owner Dashboard
- Responsive React Frontend

---







---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| IDE        | VS Code                             |
| Backend    | Java 17 + Spring Boot 3             |
| Security   | Spring Security + JWT (jjwt 0.11.5) |
| Frontend   | React.js 18 + React Router v6       |
| Database   | MySQL 8 + MySQL Workbench           |
| Maps       | Google Maps Geocoding API           |
| HTTP       | Axios                               |

---

## Project Structure

```
estates-project/
├── backend/          ← Spring Boot (Maven)
│   ├── src/main/java/com/estates/
│   │   ├── config/       SecurityConfig, AppConfig
│   │   ├── controller/   AuthController, PropertyController, AdminController
│   │   ├── service/      AuthService, PropertyService, GoogleMapsService
│   │   ├── model/        User, Property, PropertyImage
│   │   ├── repository/   UserRepository, PropertyRepository
│   │   ├── dto/          AuthDTO, PropertyDTO
│   │   └── security/     JwtService, JwtAuthFilter
│   └── src/main/resources/
│       └── application.properties
└── frontend/         ← React.js (npm)
    └── src/
        ├── pages/
        │   ├── Login.jsx, Register.jsx
        │   ├── admin/    AdminDashboard, AdminUsers, AdminProperties
        │   ├── owner/    OwnerDashboard, OwnerProperties, AddProperty, EditProperty
        │   └── user/     UserHome, PropertyDetail
        ├── components/   Navbar, PropertyCard
        ├── context/      AuthContext
        ├── services/     api.js, authService.js, propertyService.js
        └── routes/       PrivateRoute, RoleRoute
```

---

## Setup Instructions

### 1. MySQL Database

Open MySQL Workbench and run:
```sql
CREATE DATABASE estates_db;
USE estates_db;
```
Spring Boot will auto-create all tables on first run (`ddl-auto=update`).

### 2. Backend Setup

1. Open `backend/` folder in VS Code
2. Edit `src/main/resources/application.properties`:
   - Set `spring.datasource.password=your_mysql_password`
   - Set `google.maps.api.key=YOUR_KEY`
3. Run:
```bash
cd backend
mvn spring-boot:run
```
Backend starts at: `http://localhost:8080`

### 3. Frontend Setup

1. Open `frontend/` folder in VS Code
2. Edit `.env`:
   - Set `REACT_APP_GOOGLE_MAPS_KEY=YOUR_KEY`
3. Run:
```bash
cd frontend
npm install
npm start
```
Frontend starts at: `http://localhost:3000`

---

## User Roles

| Role  | Default Route  | Capabilities                                   |
|-------|---------------|------------------------------------------------|
| ADMIN | /admin        | Full control — users, all properties, stats    |
| OWNER | /owner        | Add/edit/delete own properties, upload images  |
| USER  | /browse       | Browse listings, view details & map            |

---

## API Endpoints

### Auth (Public)
```
POST /api/auth/register   { name, email, password, role }
POST /api/auth/login      { email, password }
```

### Properties (Public)
```
GET  /api/properties
GET  /api/properties/{id}
```

### Owner (JWT Required, Role: OWNER or ADMIN)
```
GET    /api/owner/properties
POST   /api/owner/properties
PUT    /api/owner/properties/{id}
DELETE /api/owner/properties/{id}
POST   /api/owner/properties/{id}/images  (multipart/form-data)
```

### Admin (JWT Required, Role: ADMIN)
```
GET    /api/admin/users
DELETE /api/admin/users/{id}
PUT    /api/admin/users/{id}/role?role=OWNER
GET    /api/admin/properties
DELETE /api/admin/properties/{id}
GET    /api/admin/stats
```

---

## JWT Flow

1. POST `/api/auth/login` → receive `{ token, role, name, userId }`
2. Store token in `localStorage`
3. Every request: `Authorization: Bearer <token>`
4. React auto-redirects by role: ADMIN→/admin, OWNER→/owner, USER→/browse

---

## Google Maps Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Enable **Geocoding API** and **Maps Embed API**
3. Create an API key
4. Add to `application.properties` AND `.env`

---

## Default Test Accounts

Register via `/register` with any email. First registration — set role to ADMIN for full access.
