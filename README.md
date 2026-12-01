<<<<<<< HEAD
# ChatSpace – MERN Real-Time Chat App

A starter one-to-one real-time chat application built with React, Express, MongoDB and Socket.IO.

## Requirements
- Node.js 20 or newer
- MongoDB local service or MongoDB Atlas database
- npm

## 1. Backend setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and set a strong unique `JWT_SECRET` and your MongoDB connection string.
```bash
npm run dev
```
The API runs at `http://localhost:5000`.

## 2. Frontend setup (new terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`.

## 3. Test two accounts
Register one account in the normal browser window and another in an incognito/private window (or another browser). Each account should see the other in Contacts. Select a contact and send messages.

## API routes
- `POST /api/auth/register` – `{ "username", "email", "password" }`
- `POST /api/auth/login` – `{ "email", "password" }`
- `GET /api/auth/me` – authenticated current user
- `GET /api/users` – authenticated list of other users
- `GET /api/messages/:userId` – authenticated conversation history
- `GET /api/health` – health check

Socket.IO event:
- Client emits `private_message` with `{ recipient, text }`
- Server emits `new_message` to sender and recipient

## Notes
- This is a learning/portfolio starter, not a production-hardened messaging service.
- For production, use HTTPS, secure token storage (prefer httpOnly cookies), rate limiting, input validation, request logging, stronger account controls, secrets management, and appropriate database/network restrictions.
- Keep `.env` files out of Git. Never commit real passwords, JWT secrets, or database credentials.
=======
# chatapp-project-
>>>>>>> 8fef1bbfed6f110fbaf10e8052a446550965fb0d
