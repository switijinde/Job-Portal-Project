# Job Portal & Recruitment Management System

## Project Overview

The Job Portal & Recruitment Management System is a full-stack web application developed to simplify the recruitment process.

It connects job seekers with recruiters and allows administrators to manage users, jobs, and recruitment activities.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Bootstrap
- Axios
- React Router
- Vite

### Backend
- Java 21
- Spring Boot
- Spring Data JPA
- Hibernate
- Spring Security
- JWT Authentication
- REST APIs
- Maven

### Database
- PostgreSQL

### Tools
- IntelliJ IDEA
- VS Code
- Postman
- Git & GitHub
- Swagger

## Main Modules

### 1. Admin Module
- Manage users.
- Manage recruiters and job seekers.
- View and manage companies.
- Approve or reject job postings.
- Monitor applications and recruitment activities.

### 2. Recruiter Module
- Manage company profiles.
- Add and manage job postings.
- View job applications.
- View candidate profiles.
- Download candidate resumes.
- Update application status.
- Schedule and manage interviews.

### 3. Job Seeker Module
- Register and log in.
- Manage personal profile.
- Upload resume.
- Search and filter approved jobs.
- Apply for jobs with a cover letter.
- View application history and status.
- View interview details.

## Key Features

- Role-based authentication and authorization.
- JWT-based security.
- RESTful API integration.
- Job search and filtering.
- Resume upload and download.
- Duplicate job application prevention.
- Application status management.
- Interview scheduling and management.
- PostgreSQL database integration.

## Project Structure

```text
Job-Portal-Project/
│
├── Backend/
│   └── job-portal-backend/
│
├── Frontend/
│   └── job-portal-frontend/
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Java 21
- Node.js and npm
- PostgreSQL
- Maven
- Git

### Backend Setup

1. Clone the repository.

```bash
git clone https://github.com/switijinde/Job-Portal-Project.git
```

2. Open the backend folder.

```bash
cd Backend/job-portal-backend
```

3. Configure PostgreSQL database credentials in `application.properties` using environment variables.

4. Run the Spring Boot application.

```bash
mvn spring-boot:run
```

Backend runs on:

`http://localhost:8080`

### Frontend Setup

1. Open another terminal.
2. Navigate to the frontend folder.

```bash
cd Frontend/job-portal-frontend
```

3. Install dependencies.

```bash
npm install
```

4. Start the frontend application.

```bash
npm run dev
```

Frontend runs on the Vite development server, usually:

`http://localhost:5173`

## API Documentation

API documentation is available through Swagger UI when Swagger is configured and the backend application is running.

`http://localhost:8080/swagger-ui/index.html`

## Future Enhancements

- Email notifications.
- Advanced job recommendations.
- Online interview integration.
- Enhanced reporting and analytics.

## Author

**Switi Jinde**

GitHub: https://github.com/switijinde

