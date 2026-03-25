// config/database.js - MySQL connection pool
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sl_bus_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+05:30', // Sri Lanka Standard Time
  charset: 'utf8mb4',
});

// Test connection on startup
const testConnection = async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅ MySQL connected successfully');
    conn.release();
  } catch (err) {
    console.error('❌ MySQL connection failed:', err && err.message ? err.message : err);
    if (err && err.code) {
      console.error('   Error code:', err.code);
    }
    if (err && err.sqlMessage) {
      console.error('   SQL message:', err.sqlMessage);
    }
    process.exit(1);
  }
};

module.exports = { pool, testConnection };
