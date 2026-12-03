# 🌾 KisanSetu
### A Smart Farmer Procurement Management Platform

**KisanSetu** is a digital platform designed to connect farmers with agricultural procurement centres. It helps farmers discover centres, book digital tokens, track queues and procurement progress, and view payment updates through a single platform.

🌐 **Live Website:** https://kisan-setu-olive-xi.vercel.app

Developed as an MVP/prototype for **Smart India Hackathon 2026**.

---

## 🚜 Problem Statement

Farmers often face long waiting times, limited information about procurement schedules, uncertainty about centre availability, and a lack of transparency around procurement and payments.

KisanSetu aims to make the procurement process more accessible and transparent.

## ✨ Key Features

- Phone-based authentication using OTP verification
- Role-based access for Farmers, Centre Staff, and Admins
- Procurement centre discovery
- Digital token booking
- Live queue and token status tracking
- Procurement progress tracking
- Payment status tracking
- Separate dashboards for Farmers, Staff, and Admin
- Notifications and updates
- Multilingual-ready interface
- Responsive mobile-friendly design

## 🧰 Tech Stack

**Frontend**
- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- Socket.IO Client
- Lucide React
- Recharts

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt
- Socket.IO

**Deployment**
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## 📂 Project Structure

```text
KisanSetu/
├── client/       # React + Vite frontend
│   └── src/
├── server/       # Node.js + Express backend
│   └── src/
├── .gitignore
└── README.md
```

## ⚙️ Run Locally

### Prerequisites
- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the repository

```bash
git clone https://github.com/harshithaanchan7/KisanSetu.git
cd KisanSetu
```

### 2. Start the Backend

```bash
cd server
npm install
```

Create a `server/.env` file:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/kisansetu
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
OTP_MODE=mock
```

Start the server:

```bash
npm run dev
```

### 3. Start the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `client/.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite, usually `http://localhost:5173`.

### 4. Demo OTP

When `OTP_MODE=mock` is enabled, use the mock OTP configured by the application.

## 🔐 Environment Variables

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Authentication token secret |
| `JWT_EXPIRES_IN` | Token validity duration |
| `CLIENT_URL` | Frontend URL for CORS |
| `OTP_MODE` | Mock OTP configuration |
| `VITE_API_URL` | Backend API URL |

**Important:** Never commit actual `.env` files or secrets to GitHub.

## 🌍 Live Deployment

- **Website:** https://kisan-setu-olive-xi.vercel.app
- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

## 🔮 Future Enhancements

- Real SMS and WhatsApp integration
- Map-based procurement centre discovery
- Additional regional languages
- Improved offline support
- Data-driven waiting-time predictions
- Advanced procurement analytics

## 🤝 Contributing

Contributions and suggestions are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

---

<p align="center">Made with ❤️ for Farmers</p>
