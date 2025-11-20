
require('dotenv').config();
const express = require('express');
const path = require('path');
const apiRoutes = require('./src/routes/api');
const redirectRoutes = require('./src/routes/redirect');
const healthController = require('./src/controllers/healthController');
const errorHandler = require('./src/middleware/errorHandler');
const logger = require('./src/middleware/logger');
const { connect } = require('./src/config/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);
app.use(express.static(path.join(__dirname, 'src/public')));

app.get('/healthz', healthController.check);
app.use('/api', apiRoutes);
app.use('/', redirectRoutes);


app.use(errorHandler);

connect().then(() => {
  app.listen(PORT, () => {
    console.log(` Server running on http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/healthz`);
  });
}).catch(err => {
  console.error('Failed to start server due to DB connection error:', err);
  process.exit(1);
});

module.exports = app;
