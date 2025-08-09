/**
export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Only POST allowed' });
  }
  console.log('Request body:', req.body);
  return res.status(200).json({ message: 'Test OK' });
}
**/
import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Only POST allowed' });
  }

  if (!process.env.ZOHO_USER || !process.env.ZOHO_PASS) {
    console.error('Missing ZOHO_USER or ZOHO_PASS env variables');
    return res.status(500).json({ message: 'Email configuration error: missing env vars' });
  }

  const { name, email, phone, company, process: processField } = req.body || {};

  if (!name || !email || !phone || !processField) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.zoho.eu', // poprawiony host
    port: 465,
    secure: true,
    auth: {
      user: process.env.ZOHO_USER,
      pass: process.env.ZOHO_PASS,
    },
  });

  const mailOptions = {
    from: process.env.ZOHO_USER,
    to: process.env.ZOHO_USER,
    subject: 'Nowe zapytanie z formularza kontaktowego',
    text: `
Name: ${name}
Email: ${email}
Phone: ${phone}
Company: ${company || '-'}
Process: ${processField}
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return res.status(200).json({ message: 'Email sent successfully' });
  } catch (error) {
    console.error('Error sending email:', error.message);
    return res.status(500).json({ message: 'Error sending email', error: error.message });
  }
}
