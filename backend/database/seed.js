const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data (respect FK order)
    await pool.execute('SET FOREIGN_KEY_CHECKS = 0');

    await pool.execute('DELETE FROM favorites');
    await pool.execute('DELETE FROM stops');
    await pool.execute('DELETE FROM timetables');
    await pool.execute('DELETE FROM routes');
    await pool.execute('DELETE FROM buses');
    await pool.execute('DELETE FROM users');

    await pool.execute('ALTER TABLE favorites AUTO_INCREMENT = 1');
    await pool.execute('ALTER TABLE stops AUTO_INCREMENT = 1');
    await pool.execute('ALTER TABLE timetables AUTO_INCREMENT = 1');
    await pool.execute('ALTER TABLE routes AUTO_INCREMENT = 1');
    await pool.execute('ALTER TABLE buses AUTO_INCREMENT = 1');
    await pool.execute('ALTER TABLE users AUTO_INCREMENT = 1');

    await pool.execute('SET FOREIGN_KEY_CHECKS = 1');

    // =========================
    // USERS
    // =========================
    const adminPassword = await bcrypt.hash('Mubaa12345', 10);
    const userPassword = await bcrypt.hash('password123', 10);

    await pool.execute(
      `
      INSERT INTO users (name, email, password, role)
      VALUES
      (?, ?, ?, ?),
      (?, ?, ?, ?),
      (?, ?, ?, ?),
      (?, ?, ?, ?),
      (?, ?, ?, ?)
      `,
      [
        'System Admin', 'admin@slbus.lk', adminPassword, 'admin',
        'Kasun Perera', 'kasun@example.com', userPassword, 'user',
        'Nimali Silva', 'nimali@example.com', userPassword, 'user',
        'Rashmi Fernando', 'rashmi@example.com', userPassword, 'user',
        'Dilan Jayasekara', 'dilan@example.com', userPassword, 'user'
      ]
    );

    // =========================
    // BUSES
    // =========================
    const buses = [
      ['NB-1023', 'luxury', 'CTB'],
      ['NB-2045', 'semi-luxury', 'Private Express'],
      ['NB-3310', 'normal', 'SLTB'],
      ['NB-4412', 'expressway', 'Intercity Express'],
      ['NB-5501', 'semi-luxury', 'SuperLine'],
      ['NB-6619', 'normal', 'Central Transport'],
      ['NB-7720', 'luxury', 'Southern Express'],
      ['NB-8834', 'semi-luxury', 'Highway Riders'],
      ['NB-9940', 'normal', 'Public Transit'],
      ['NB-1088', 'expressway', 'Elite Travels']
    ];

    for (const bus of buses) {
      await pool.execute(
        'INSERT INTO buses (bus_number, type, operator) VALUES (?, ?, ?)',
        bus
      );
    }

    // =========================
    // ROUTES
    // =========================
    const routes = [
      ['001', 'Colombo', 'Kandy'],
      ['002', 'Colombo', 'Galle'],
      ['003', 'Colombo', 'Kurunegala'],
      ['004', 'Kandy', 'Jaffna'],
      ['005', 'Negombo', 'Matara'],
      ['006', 'Colombo', 'Anuradhapura'],
      ['007', 'Kurunegala', 'Badulla'],
      ['008', 'Galle', 'Hambantota'],
      ['009', 'Colombo', 'Trincomalee'],
      ['010', 'Kandy', 'Nuwara Eliya']
    ];

    for (const route of routes) {
      await pool.execute(
        'INSERT INTO routes (route_number, start_location, end_location) VALUES (?, ?, ?)',
        route
      );
    }

    // =========================
    // STOPS
    // =========================
    const stops = [
      [1, 'Kadawatha', 1],
      [1, 'Warakapola', 2],
      [1, 'Peradeniya', 3],

      [2, 'Kalutara', 1],
      [2, 'Aluthgama', 2],
      [2, 'Hikkaduwa', 3],

      [3, 'Nittambuwa', 1],
      [3, 'Pannala', 2],
      [3, 'Kurunegala Town', 3],

      [4, 'Dambulla', 1],
      [4, 'Vavuniya', 2],
      [4, 'Kilinochchi', 3],

      [5, 'Panadura', 1],
      [5, 'Ambalangoda', 2],
      [5, 'Tangalle', 3]
    ];

    for (const stop of stops) {
      await pool.execute(
        'INSERT INTO stops (route_id, stop_name, stop_order) VALUES (?, ?, ?)',
        stop
      );
    }

    // =========================
    // TIMETABLES (20 schedules)
    // =========================
    const timetables = [
      [1, 1, '05:30:00', '08:45:00'],
      [2, 2, '06:00:00', '09:15:00'],
      [3, 3, '06:30:00', '09:30:00'],
      [4, 4, '07:00:00', '13:00:00'],
      [5, 5, '07:30:00', '12:30:00'],
      [6, 6, '08:00:00', '12:00:00'],
      [7, 7, '08:30:00', '14:15:00'],
      [8, 8, '09:00:00', '12:45:00'],
      [9, 9, '09:30:00', '15:00:00'],
      [10, 10, '10:00:00', '13:30:00'],

      [1, 2, '11:00:00', '14:15:00'],
      [2, 3, '11:30:00', '14:45:00'],
      [3, 4, '12:00:00', '18:00:00'],
      [4, 5, '12:30:00', '17:30:00'],
      [5, 6, '13:00:00', '17:00:00'],
      [6, 7, '13:30:00', '19:00:00'],
      [7, 8, '14:00:00', '17:45:00'],
      [8, 9, '15:00:00', '20:30:00'],
      [9, 10, '16:00:00', '19:30:00'],
      [10, 1, '17:30:00', '20:45:00']
    ];

    for (const schedule of timetables) {
      await pool.execute(
        `
        INSERT INTO timetables (bus_id, route_id, departure_time, arrival_time)
        VALUES (?, ?, ?, ?)
        `,
        schedule
      );
    }

    // =========================
    // FAVORITES SAMPLE
    // =========================
    await pool.execute(
      `
      INSERT INTO favorites (user_id, route_id)
      VALUES
      (?, ?),
      (?, ?),
      (?, ?)
      `,
      [
        2, 1,
        3, 2,
        4, 3
      ]
    );

    console.log('✅ Database seeded successfully!');
    console.log('------------------------------------');
    console.log('Admin Login:');
    console.log('Email: admin@slbus.lk');
    console.log('Password: Mubaa12345');
    console.log('------------------------------------');

    process.exit(0);

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();