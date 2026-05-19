const mongoose = require('mongoose');

async function connectDB() {
  const url = process.env.URL;

  if (!url) {
    throw new Error('Missing MongoDB connection string in process.env.URL');
  }

  try {
    await mongoose.connect(url);
    console.log('db connected...');
  } catch (error) {
    if (error?.code === 8000 || /authentication failed/i.test(error?.message || '')) {
      console.error('MongoDB authentication failed. Update the Atlas username/password in Backend/.env and try again.');
    } else {
      console.error(`MongoDB connection failed: ${error.message}`);
    }

    throw error;
  }

  const db = mongoose.connection;

  db.on('disconnected', () => {
    console.log('db disconnected');
  });

  db.on('error', (error) => {
    console.error(`MongoDB connection error: ${error.message}`);
  });

  return db;
}

module.exports = connectDB;


