// database/seed.js - Seeds the database with sample data
// Run with: node database/seed.js  (from backend/ folder)
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
};

async function seed() {
  let conn;
  try {
    conn = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL');

    // Create DB
    await conn.execute(`CREATE DATABASE IF NOT EXISTS sl_bus_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conn.execute(`USE sl_bus_db`);

    // Create tables
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('user','admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS buses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        bus_number VARCHAR(20) NOT NULL UNIQUE,
        type ENUM('normal','semi-luxury','luxury','expressway') DEFAULT 'normal',
        operator VARCHAR(100),
        ac BOOLEAN DEFAULT FALSE,
        capacity INT DEFAULT 50,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS routes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        route_number VARCHAR(20),
        start_location VARCHAR(100) NOT NULL,
        end_location VARCHAR(100) NOT NULL,
        distance_km DECIMAL(6,2),
        via TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS timetables (
        id INT AUTO_INCREMENT PRIMARY KEY,
        bus_id INT NOT NULL,
        route_id INT NOT NULL,
        departure_time TIME NOT NULL,
        arrival_time TIME NOT NULL,
        days_of_operation VARCHAR(100) DEFAULT 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE CASCADE,
        FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
      )
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS favorites (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        route_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_favorite (user_id, route_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
      )
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS stops (
        id INT AUTO_INCREMENT PRIMARY KEY,
        route_id INT NOT NULL,
        stop_name VARCHAR(100) NOT NULL,
        stop_order INT NOT NULL,
        distance_from_start DECIMAL(6,2),
        FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
      )
    `);

    console.log('✅ Tables created');

    // Clear existing data
    await conn.execute('SET FOREIGN_KEY_CHECKS=0');
    await conn.execute('TRUNCATE TABLE stops');
    await conn.execute('TRUNCATE TABLE favorites');
    await conn.execute('TRUNCATE TABLE timetables');
    await conn.execute('TRUNCATE TABLE routes');
    await conn.execute('TRUNCATE TABLE buses');
    await conn.execute('TRUNCATE TABLE users');
    await conn.execute('SET FOREIGN_KEY_CHECKS=1');

    // Seed users with hashed passwords
    const adminPass = await bcrypt.hash('Admin@123', 10);
    const userPass = await bcrypt.hash('User@123', 10);

    await conn.execute(
      `INSERT INTO users (name, email, password, role) VALUES (?,?,?,?), (?,?,?,?), (?,?,?,?)`,
      [
        'Admin User', 'admin@slbus.lk', adminPass, 'admin',
        'Kamal Perera', 'kamal@example.com', userPass, 'user',
        'Nimal Silva', 'nimal@example.com', userPass, 'user',
      ]
    );
    console.log('✅ Users seeded (admin: admin@slbus.lk / Admin@123)');

    // Seed buses
    await conn.execute(`
      INSERT INTO buses (bus_number, type, operator, ac, capacity) VALUES
      ('NB-1001','luxury','SLTB',TRUE,45),
      ('NB-1002','semi-luxury','SLTB',FALSE,52),
      ('NB-1003','normal','Private',FALSE,60),
      ('NB-1004','expressway','Private',TRUE,40),
      ('NB-1005','luxury','SLTB',TRUE,45),
      ('NB-2001','normal','Private',FALSE,55),
      ('NB-2002','semi-luxury','SLTB',FALSE,52),
      ('NB-3001','luxury','Private',TRUE,45),
      ('NB-3002','normal','SLTB',FALSE,60),
      ('NB-4001','expressway','SLTB',TRUE,40)
    `);
    console.log('✅ Buses seeded');

    // Seed routes
    await conn.execute(`
      INSERT INTO routes (route_number, start_location, end_location, distance_km, via) VALUES
      ('100','Colombo','Kandy',116.0,'Kadawatha, Nittambuwa, Ambepussa, Kegalle, Mawanella'),
      ('101','Colombo','Galle',126.0,'Panadura, Kalutara, Aluthgama, Hikkaduwa'),
      ('102','Colombo','Jaffna',396.0,'Kurunegala, Dambulla, Vavuniya'),
      ('103','Kandy','Nuwara Eliya',78.0,'Peradeniya, Gampola, Nawalapitiya'),
      ('104','Colombo','Negombo',38.0,'Ja-Ela, Seeduwa'),
      ('105','Galle','Matara',43.0,'Unawatuna, Weligama'),
      ('106','Colombo','Badulla',218.0,'Kandy, Nuwara Eliya, Haputale'),
      ('107','Colombo','Ratnapura',101.0,'Homagama, Avissawella'),
      ('108','Kandy','Matale',26.0,'Katugastota'),
      ('109','Colombo','Kurunegala',93.0,'Kadawatha, Ganemulla, Veyangoda')
    `);
    console.log('✅ Routes seeded');

    // Seed timetables
    await conn.execute(`
      INSERT INTO timetables (bus_id, route_id, departure_time, arrival_time, days_of_operation) VALUES
      (1,1,'05:30:00','09:00:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (2,1,'06:00:00','09:30:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (3,1,'07:00:00','10:45:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (4,1,'08:00:00','11:30:00','Mon,Tue,Wed,Thu,Fri'),
      (5,1,'12:00:00','15:30:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (1,2,'06:30:00','09:30:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (2,2,'07:30:00','10:30:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (6,2,'09:00:00','12:00:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (7,3,'05:00:00','13:00:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (8,3,'07:00:00','15:00:00','Mon,Tue,Wed,Thu,Fri'),
      (3,4,'06:00:00','08:30:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (9,5,'05:30:00','06:30:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (10,5,'07:00:00','08:00:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (4,5,'08:30:00','09:30:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (5,6,'06:00:00','07:30:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (6,7,'05:00:00','09:00:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (7,8,'06:00:00','07:00:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (8,9,'06:00:00','07:00:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (9,10,'05:30:00','08:00:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
      (10,10,'07:00:00','09:30:00','Mon,Tue,Wed,Thu,Fri,Sat,Sun')
    `);
    console.log('✅ Timetables seeded');

    // Seed stops
    await conn.execute(`
      INSERT INTO stops (route_id, stop_name, stop_order, distance_from_start) VALUES
      (1,'Colombo Fort',1,0),(1,'Kadawatha',2,12.5),(1,'Nittambuwa',3,35.0),
      (1,'Ambepussa',4,55.0),(1,'Kegalle',5,75.0),(1,'Mawanella',6,90.0),(1,'Kandy',7,116.0),
      (2,'Colombo Fort',1,0),(2,'Panadura',2,26.0),(2,'Kalutara',3,45.0),
      (2,'Aluthgama',4,66.0),(2,'Hikkaduwa',5,98.0),(2,'Galle',6,126.0),
      (5,'Colombo Fort',1,0),(5,'Ja-Ela',2,20.0),(5,'Seeduwa',3,28.0),(5,'Negombo',4,38.0)
    `);
    console.log('✅ Stops seeded');

    console.log('\n🎉 Database seeded successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin Login: admin@slbus.lk / Admin@123');
    console.log('User Login:  kamal@example.com / User@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  } catch (err) {
    console.error('❌ Seeding failed:', err && err.message ? err.message : err);
    if (err && err.code) {
      console.error('   Error code:', err.code);
    }
    if (err && err.sqlMessage) {
      console.error('   SQL message:', err.sqlMessage);
    }
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
}

seed();
