# 🚀 Automated Invoice Generator

A full-stack web application that allows freelancers and small businesses to create, manage, and send professional invoices.  
The app supports client details, itemized billing, tax calculations, payment tracking, and PDF generation.

Now updated to use **SQLite3** for lightweight and portable database storage.

---

## ✨ Features

- 📄 **Responsive Invoice Forms** – Built with React for client/project/service input  
- 🗄️ **SQLite3 Database** – Portable and easy to manage, no external DB server required  
- 🖨️ **PDF Generation** – Generate professional, downloadable invoices  
- 💰 **GST/Tax Calculation** – Automatic computation of totals with tax logic  
- 📧 **Email Support** – Send invoices via email with PDF attachments (Nodemailer)  
- ✅ **Payment Tracking** – Mark invoices as Paid/Unpaid  

---

## 🏗️ Tech Stack

- **Frontend**: React, Axios, TailwindCSS (optional for styling)  
- **Backend**: Node.js, Express.js  
- **Database**: SQLite3  
- **PDF Generation**: pdfmake / pdf-lib  
- **Emailing**: Nodemailer  

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/ashish6123/automated_invoice_generator_GUVI.git
cd automated_invoice_generator_GUVI
```

### 2️⃣ Backend Setup
```bash
cd server
npm install
npm run dev
```
➡ Runs Express backend with SQLite3.

### 3️⃣ Frontend Setup
```bash
cd ../client
npm install
npm start
```
➡ Runs React frontend on `http://localhost:3000`.

---

## 📊 Database

The app uses **SQLite3**. A `database.sqlite` file is automatically created in the backend project root.

**Tables include:**
- `clients` – client details  
- `invoices` – invoice headers (id, client, date, status, total)  
- `invoice_items` – itemized services/products  

---

## 🖨️ PDF Generation

Invoices can be exported as **PDF files** with all details (client info, items, tax, totals).

---

## 📧 Email Support

Invoices can be sent via email as PDF attachments using **Nodemailer**.  
Update your email credentials in `.env`:

```env
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_password
PORT=5000
```

---

## 🚀 Running the Project

- Start backend: `npm run dev` inside `/server`  
- Start frontend: `npm start` inside `/client`  
- Open [http://localhost:3000](http://localhost:3000)  

---

## 📌 Future Improvements

- Add authentication (JWT) for multi-user support  
- Add dashboard with analytics & reporting  
- Enable multiple tax rules and currencies  
- Cloud deployment (Render/Heroku + Vercel/Netlify)  

---

## 📝 License

This project is licensed under the [MIT License](LICENSE).

---

## 🤝 Contributing

Contributions are welcome!  

1. Fork the repo  
2. Create your feature branch (`git checkout -b feature/my-feature`)  
3. Commit your changes (`git commit -m 'Add new feature'`)  
4. Push to the branch (`git push origin feature/my-feature`)  
5. Open a Pull Request  

---


