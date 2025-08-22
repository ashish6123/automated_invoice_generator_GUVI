
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { v4 as uuidv4 } from 'uuid';
import nodemailer from 'nodemailer';
import { createPdf } from './pdf.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const DB_URL = process.env.DATABASE_URL || './invoices.db';

let db;

// Initialize DB async
(async () => {
  db = await open({ filename: DB_URL, driver: sqlite3.Database });
  await db.exec(`
    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'UNPAID',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
})();

const nowISO = () => new Date().toISOString();

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/invoices', async (req, res) => {
  const rows = await db.all('SELECT * FROM invoices ORDER BY created_at DESC');
  const parsed = rows.map(r => ({ ...r, data: JSON.parse(r.data) }));
  res.json(parsed);
});

app.get('/api/invoices/:id', async (req, res) => {
  const row = await db.get('SELECT * FROM invoices WHERE id = ?', req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  row.data = JSON.parse(row.data);
  res.json(row);
});

app.post('/api/invoices', async (req, res) => {
  const invoice = req.body;
  const id = uuidv4();
  const status = invoice.status || 'UNPAID';
  const created_at = nowISO();
  const updated_at = created_at;
  await db.run('INSERT INTO invoices (id, data, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?)', 
    [id, JSON.stringify(invoice), status, created_at, updated_at]);
  res.status(201).json({ id, status, created_at, updated_at, data: invoice });
});

app.put('/api/invoices/:id', async (req, res) => {
  const invoice = req.body;
  const status = invoice.status || 'UNPAID';
  const updated_at = nowISO();
  const result = await db.run('UPDATE invoices SET data = ?, status = ?, updated_at = ? WHERE id = ?', 
    [JSON.stringify(invoice), status, updated_at, req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ id: req.params.id, status, updated_at, data: invoice });
});

app.delete('/api/invoices/:id', async (req, res) => {
  const result = await db.run('DELETE FROM invoices WHERE id = ?', req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// PDF download
app.get('/api/invoices/:id/pdf', async (req, res) => {
  const row = await db.get('SELECT * FROM invoices WHERE id = ?', req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  const invoice = JSON.parse(row.data);
  try {
    const { buffer, filename } = await createPdf({ ...invoice, id: row.id, status: row.status });
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`
    });
    res.send(buffer);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

// Email PDF
app.post('/api/invoices/:id/email', async (req, res) => {
  const { to } = req.body;
  if (!to) return res.status(400).json({ error: 'Missing "to" email' });

  const row = await db.get('SELECT * FROM invoices WHERE id = ?', req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  const invoice = JSON.parse(row.data);
  try {
    const { buffer, filename } = await createPdf({ ...invoice, id: row.id, status: row.status });

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: (process.env.SMTP_SECURE || 'false') === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || 'no-reply@example.com',
      to,
      subject: `Invoice ${invoice.invoiceNumber || row.id}`,
      text: `Please find attached the invoice ${invoice.invoiceNumber || row.id}.`,
      attachments: [{ filename, content: buffer }]
    });

    res.json({ sent: true, messageId: info.messageId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to email invoice' });
  }
});

app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
