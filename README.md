# CampusVoice: Campus Infrastructure Complaint and Priority Management System

A MERN-stack web application for reporting, prioritising and resolving campus infrastructure problems. Built for Dayananda Sagar College of Engineering.

Supports UN Sustainable Development Goals **SDG 9** (Industry, Innovation and Infrastructure) and **SDG 4** (Quality Education).

## Features

- Role-based access for student, teacher, staff and admin
- Report issues with photo upload (Cloudinary)
- Upvoting and duplicate complaint detection
- Automatic priority score (severity, upvotes, affected users, age) with a daily recalculation
- Admin assigns staff, staff updates status, full complaint history
- Real-time notifications (Socket.IO)
- Feedback with a 1 to 5 star rating
- Admin analytics dashboard (Chart.js) and user management

## Tech stack

React, Vite, Tailwind CSS, Chart.js, Node.js, Express.js, MongoDB (Mongoose), Socket.IO, JWT, bcrypt, Multer, Cloudinary

## Getting started

### Prerequisites

Node.js (LTS), Git, and a MongoDB Atlas cluster.

### Backend

```
cd server
npm install
```

Create `server/.env` with these values:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the server and create the default admin and staff accounts once:

```
npm run dev
node seed.js
```

### Frontend

```
cd client
npm install
npm run dev
```

## Project structure

```
client/   React frontend
server/   Express API, models, routes, Socket.IO
```