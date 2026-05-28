const express = require('express');
const app = require('./App');

const port = process.env.PORT || 3000;

// Keep a direct Express import in the entrypoint so Vercel recognizes this project as an Express app.
void express;

if (require.main === module) {
  app
    .initializeApp()
    .then(() => {
      app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
      });
    })
    .catch((error) => {
      console.error('Server startup aborted because the database connection failed.');
      console.error(error);
      process.exit(1);
    });
}

module.exports = app;
