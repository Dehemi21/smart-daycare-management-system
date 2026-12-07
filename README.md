
# Smart Daycare Management System

<p align="center">
  <strong>A Smart and Secure Daycare Management Solution</strong>
</p>

<p align="center">
  A mobile-based daycare management system designed to simplify daily daycare operations and improve communication between administrators, teachers, and parents.
</p>

---

## About the Project

The **Smart Daycare Management System (SDMS)** is a group-developed software project that helps daycare centers manage their daily activities efficiently.

The system provides separate access for administrators, teachers, and parents. It helps manage child records, attendance, daily activities, staff information, schedules, and parent-related services through a centralized platform.

Our goal is to improve daycare management, reduce manual work, and provide parents with better visibility into their children's daily experiences.

## Key Features

### Administrator
- Secure administrator login
- Manage child records
- View and manage staff records
- Manage staff schedules
- Monitor attendance records

### Teacher
- Secure teacher login
- View child information
- Record daily attendance
- Upload daily activities and photos
- Record meal, nap, and learning activities

### Parent
- Parent registration and login
- View child's attendance history
- View daily activities and uploaded photos
- Submit pickup requests
- Manage authorized guardians

## Technologies Used

| Area | Technologies |
|---|---|
| Mobile Application | React Native |
| Mobile Development | Expo |
| Backend | Node.js |
| API Framework | Express.js |
| Database | MongoDB Atlas |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcrypt |
| Version Control | Git & GitHub |

## System Architecture

The application follows a client-server architecture.

1. The React Native mobile application provides the user interface.
2. The Express.js backend handles API requests and business logic.
3. MongoDB Atlas stores application data.
4. JWT-based authentication helps secure protected API routes.

## Project Structure

```text
smart-daycare-management-system/
│
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
│
├── mobile-app/
│   ├── screens/
│   ├── components/
│   ├── assets/
│   ├── App.js
│   └── app.json
│
├── .gitignore
└── README.md
```

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Git
- Expo Go mobile application
- MongoDB Atlas account

### 1. Clone the Repository

```bash
git clone https://github.com/Dehemi21/smart-daycare-management-system.git
```

Navigate to the project directory:

```bash
cd smart-daycare-management-system
```

### 2. Set Up the Backend

Navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend folder and configure the environment variables required by the backend application.

Example configuration:

```env
PORT=3000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Use the exact environment variable names expected by the backend configuration.

Start the backend server:

```bash
npm start
```

The backend should run on port `3000`.

### 3. Set Up the Mobile Application

Open another terminal and navigate to the mobile application folder:

```bash
cd mobile-app
```

Install dependencies:

```bash
npm install
```

Configure the backend API URL in the mobile application to use your computer's local network IP address.

Start Expo:

```bash
npx expo start
```

Scan the QR code using the Expo Go application on your Android device.

**Note:** Make sure your computer and mobile device are connected to the same Wi-Fi network when testing locally.

## Security

- Role-based access for administrators, teachers, and parents.
- JWT-based authentication for protected routes.
- Password hashing for account security.
- Environment variables for sensitive configuration.
- Parent-specific access to linked child information.

## Project Objectives

- Digitize daycare management activities.
- Improve communication between parents and daycare staff.
- Maintain organized child attendance records.
- Provide parents with updates about their children's daily activities.
- Improve the efficiency of daycare administration.

## Future Improvements

- Enhanced reporting and analytics.
- Additional notification features.
- Further improvements to application deployment.
- Additional security and performance enhancements.

## Contributors

**Group Project – Smart Daycare Management System**

Developed collaboratively as part of an academic software development project.

## Repository

GitHub: https://github.com/Dehemi21/smart-daycare-management-system

---

<p align="center">
  <strong>Smart Daycare Management System</strong><br/>
  Making Daycare Management Smarter and Easier.
</p>
