import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import path from 'path';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// In-memory store for carts
// Key: email, Value: { items, lastActive, notified }
const activeCarts = new Map<string, { items: any[], lastActive: number, notified: boolean }>();

// Endpoint to track cart activity
app.post('/api/cart/track', (req, res) => {
  const { email, items } = req.body;
  if (!email || !items) {
    return res.status(400).json({ error: 'Email and items are required' });
  }

  if (items.length === 0) {
    // If cart is empty, remove from tracking
    activeCarts.delete(email);
    return res.json({ status: 'cleared' });
  }

  activeCarts.set(email, {
    items,
    lastActive: Date.now(),
    notified: false
  });

  res.json({ status: 'tracked' });
});

// Endpoint to mark cart as completed (checkout success)
app.post('/api/cart/complete', (req, res) => {
  const { email } = req.body;
  if (email) {
    activeCarts.delete(email);
  }
  res.json({ status: 'completed' });
});

// Background job to check for abandoned carts
// For demonstration, we consider a cart abandoned after 1 minute of inactivity
const ABANDONED_TIMEOUT_MS = 60 * 1000; 

// Setup ethereal email for testing
let transporter: nodemailer.Transporter;
nodemailer.createTestAccount().then(account => {
  transporter = nodemailer.createTransport({
    host: account.smtp.host,
    port: account.smtp.port,
    secure: account.smtp.secure,
    auth: {
      user: account.user,
      pass: account.pass
    }
  });
  console.log('Test email account created. Emails will be logged to console.');
});

setInterval(async () => {
  const now = Date.now();
  for (const [email, cartData] of activeCarts.entries()) {
    if (!cartData.notified && (now - cartData.lastActive > ABANDONED_TIMEOUT_MS)) {
      // Mark as notified so we don't spam
      cartData.notified = true;
      activeCarts.set(email, cartData);

      console.log(`[Abandoned Cart] Sending email to ${email}...`);
      
      if (transporter) {
        try {
          const info = await transporter.sendMail({
            from: '"Poster Wall Art Pro" <hello@posterwallartpro.com>',
            to: email,
            subject: 'Did you forget something? 🎨',
            text: `Hi there, we noticed you left some amazing posters in your cart. Use code COMEBACK10 for 10% off your order!`,
            html: `
              <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto;">
                <h2>You left something behind!</h2>
                <p>Hi there,</p>
                <p>We noticed you left some amazing posters in your cart. They're waiting for you!</p>
                <p>To help you complete your gallery wall, here's a 10% discount code:</p>
                <div style="background: #f4f4f5; padding: 16px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 2px; margin: 24px 0;">
                  COMEBACK10
                </div>
                <p>Click the link below to return to your cart and complete your purchase.</p>
                <a href="${process.env.APP_URL || 'http://localhost:3000'}/checkout" style="display: inline-block; background: #171717; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Return to Checkout</a>
              </div>
            `
          });
          console.log(`[Abandoned Cart] Email sent to ${email}! Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
        } catch (error) {
          console.error(`Failed to send email to ${email}:`, error);
        }
      }
    }
  }
}, 10000); // Check every 10 seconds

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
