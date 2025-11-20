
const mongoose = require('mongoose');

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error(' MONGODB_URI is not set in environment variables');
  process.exit(1);
}

const connectOptions = {

  useNewUrlParser: true,
  useUnifiedTopology: true,
 
};

mongoose.connection.on('connected', () => {
  console.log(' Connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error(' MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected');
});

async function connect() {
  try {
    await mongoose.connect(mongoUri, connectOptions);
  } catch (err) {
    console.error(' Failed to connect to MongoDB:', err);
    process.exit(1);
  }
}


module.exports = {
  mongoose,
  connect
};
