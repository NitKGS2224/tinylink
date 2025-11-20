
require('dotenv').config();
const { connect, mongoose } = require('./database');
const { Schema } = mongoose;

const linkSchema = new Schema({
  code: { type: String, required: true, unique: true, maxlength: 8 },
  url: { type: String, required: true },
  clicks: { type: Number, default: 0 },
  last_clicked: { type: Date, default: null },
}, { timestamps: { createdAt: 'created_at' } });

async function initDatabase() {
  try {
    await connect();
    console.log('🔧 Initializing database (ensuring indexes)...');


    const Link = mongoose.model('Link_init', linkSchema, 'links');


    await Link.init();

    console.log('✅ Database indexes created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
}

initDatabase();
