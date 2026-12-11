# StockFlow - Inventory Management System

StockFlow is a full-stack web application designed for small businesses to manage products, track stock movements, and monitor inventory efficiently.

## Features

- Secure admin login using JWT
- Product and category management
- Stock-in, stock-out, and stock adjustment
- Low-stock and out-of-stock alerts
- Product search and filtering
- Stock movement history
- Inventory dashboard
- MongoDB transactions for data consistency
- Responsive user interface

## Technology Stack

- Frontend: HTML, CSS, Vanilla JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT, bcryptjs
- Deployment: Vercel, Render
- Version Control: Git, GitHub

## Project Structure

```text
StockFlow/
├── client/
│   ├── HTML pages
│   ├── css/
│   └── js/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   └── server.js
└── README.md
```

## Installation and Setup

### Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5500

ADMIN_NAME=Admin
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Create the admin account and start the server:

```bash
npm run seed
npm run dev
```

### Frontend

Open `client/index.html` using the VS Code Live Server extension.

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## Security

- Password hashing using bcryptjs
- JWT-based authentication
- Protected API routes
- Server-side validation
- Environment-based configuration

## Author

**Tejas Jalit**

Developed as an internship selection assignment for
CLICKINNOVATE Pvt. Ltd.
