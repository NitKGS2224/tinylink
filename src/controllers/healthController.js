
const { mongoose } = require('../config/database');

class HealthController {
  static async check(req, res) {
    try {
    
      const readyState = mongoose.connection.readyState; 
      if (readyState !== 1) {
        throw new Error('Database not connected');
      }

      res.status(200).json({
        ok: true,
        version: '1.0',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: 'connected'
      });
    } catch (error) {
      res.status(500).json({
        ok: false,
        version: '1.0',
        timestamp: new Date().toISOString(),
        error: 'Database connection failed'
      });
    }
  }
}

module.exports = HealthController;
