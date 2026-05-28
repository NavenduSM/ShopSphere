require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./db');
const authRouter = require('./routes/auth');
const productrouter = require('./routes/productroute');
const analyticroute = require('./routes/Analyticroute');
const shopslinkroute = require('./routes/Shopslink');
const adminroute = require('./routes/Adminroute');
const paymentroute = require('./routes/Paymentroute');
const paymentsuccess = require('./routes/Payment200');
const User = require('./models/User');

const app = express();
const configuredOrigins = (
  process.env.CORS_ORIGINS || process.env.FRONTEND_URL || ''
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins =
  configuredOrigins.length > 0
    ? configuredOrigins
    : [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://shopsphere-rust.vercel.app/",
      ];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
    },
    credentials: true,
  })
);

app.use(express.json());

let initializePromise;

async function initializeApp() {
  if (!initializePromise) {
    initializePromise = (async () => {
      await connectDB();

      try {
        await User.syncIndexes();
        console.log('User indexes synced');
      } catch (indexError) {
        console.error(`User index sync failed: ${indexError.message}`);
      }
    })().catch((error) => {
      initializePromise = null;
      throw error;
    });
  }

  return initializePromise;
}

app.use(async (req, res, next) => {
  try {
    await initializeApp();
    next();
  } catch (error) {
    console.error(`Server initialization failed: ${error.message}`);
    res.status(500).json({ message: 'Server initialization failed.' });
  }
});

app.use('/', authRouter);
app.use('/product', productrouter);
app.use('/analytic', analyticroute);
app.use('/shoplinks', shopslinkroute);
app.use('/shop', shopslinkroute);
app.use('/admindata', adminroute);
app.use('/payment', paymentroute);
app.use('/paymentsuccess', paymentsuccess);

app.initializeApp = initializeApp;

if (process.env.VERCEL) {
  initializeApp().catch((error) => {
    console.error(`Background initialization failed: ${error.message}`);
  });
}

module.exports = app;
