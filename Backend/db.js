const mongoose = require('mongoose');

let cachedConnection = null;
let cachedPromise = null;
let listenersAttached = false;

async function connectDB() {
  const url = process.env.URL;

  if (!url) {
    throw new Error('Missing MongoDB connection string in process.env.URL');
  }

  if (cachedConnection) {
    return cachedConnection;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(url)
      .then((mongooseInstance) => {
        console.log('db connected...');
        return mongooseInstance.connection;
      })
      .catch((error) => {
        cachedPromise = null;

        if (error?.code === 8000 || /authentication failed/i.test(error?.message || '')) {
          console.error('MongoDB authentication failed. Update the Atlas username/password in Backend/.env and try again.');
        } else {
          console.error(`MongoDB connection failed: ${error.message}`);
        }

        throw error;
      });
  }

  cachedConnection = await cachedPromise;

  if (!listenersAttached) {
    cachedConnection.on('disconnected', () => {
      console.log('db disconnected');
      cachedConnection = null;
      cachedPromise = null;
    });

    cachedConnection.on('error', (error) => {
      console.error(`MongoDB connection error: ${error.message}`);
    });

    listenersAttached = true;
  }

  return cachedConnection;
}

module.exports = connectDB;
