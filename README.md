
# Automated Invoice Generator (JavaScript Stack)

A web-based tool that generates professional, printable invoices for freelancers and small businesses.

## Tech
- Frontend: React + Vite + TailwindCSS
- Backend: Node.js (Express), SQLite (better-sqlite3)
- PDF: pdfmake
- Email: Nodemailer
- Env: dotenv

## Features
- Capture client details, itemized services, GST/tax %, totals, and payment status
- Save invoices to SQLite
- Generate downloadable invoice PDFs
- Email invoices with PDF attached

## Quick Start

### 1) Backend
```bash
cd server
cp .env.example .env
# Edit .env to set SMTP if you want email
npm install
npm run dev  # or: npm start
```
Server will start at `http://localhost:4000`

### 2) Frontend
```bash
cd client
npm install
npm run dev
```
App will be at `http://localhost:5173` (Vite), proxied to backend `/api`.

### 3) Build PDF
From the UI, create an invoice then click **Download PDF**. To send by email, add a recipient and click **Email PDF**.

## Environment (.env for server)
```
PORT=4000
DATABASE_URL=./invoices.db
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_user
SMTP_PASS=your_password
SMTP_FROM="Invoices <no-reply@example.com>"
```
