import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const DB_PATH = path.join(process.cwd(), 'data', 'home4paws.db');

// Ensure data directory exists
import fs from 'fs';
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initializeDb(db);
  }
  return db;
}

function initializeDb(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      avatar TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      location_lat REAL DEFAULT 0,
      location_lng REAL DEFAULT 0,
      role TEXT DEFAULT 'user' CHECK(role IN ('user', 'ngo', 'admin')),
      reputation_score INTEGER DEFAULT 0,
      can_foster_cats INTEGER DEFAULT 0,
      can_foster_dogs INTEGER DEFAULT 0,
      foster_capacity INTEGER DEFAULT 0,
      notification_radius REAL DEFAULT 5.0,
      notify_dogs INTEGER DEFAULT 1,
      notify_cats INTEGER DEFAULT 1,
      notify_emergency INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS animals (
      id TEXT PRIMARY KEY,
      reporter_id TEXT NOT NULL,
      animal_type TEXT NOT NULL CHECK(animal_type IN ('dog', 'cat', 'bird', 'rabbit', 'cow', 'other')),
      breed TEXT DEFAULT '',
      approx_age TEXT DEFAULT '',
      gender TEXT DEFAULT 'unknown' CHECK(gender IN ('male', 'female', 'unknown')),
      color TEXT DEFAULT '',
      size TEXT DEFAULT 'medium' CHECK(size IN ('small', 'medium', 'large')),
      animal_count INTEGER DEFAULT 1,
      status TEXT DEFAULT 'reported' CHECK(status IN ('reported', 'volunteer_enroute', 'rescued', 'fostered', 'available_adoption', 'adopted', 'lost', 'found')),
      condition_injured INTEGER DEFAULT 0,
      condition_sick INTEGER DEFAULT 0,
      condition_hungry INTEGER DEFAULT 0,
      condition_pregnant INTEGER DEFAULT 0,
      condition_with_babies INTEGER DEFAULT 0,
      condition_aggressive INTEGER DEFAULT 0,
      condition_friendly INTEGER DEFAULT 0,
      condition_urgent INTEGER DEFAULT 0,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      address TEXT DEFAULT '',
      indoor_outdoor TEXT DEFAULT 'outdoor' CHECK(indoor_outdoor IN ('indoor', 'outdoor')),
      location_detail TEXT DEFAULT '',
      description TEXT DEFAULT '',
      is_verified INTEGER DEFAULT 0,
      verification_notes TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (reporter_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS animal_images (
      id TEXT PRIMARY KEY,
      animal_id TEXT NOT NULL,
      image_url TEXT NOT NULL,
      image_type TEXT DEFAULT 'report' CHECK(image_type IN ('report', 'rescue', 'adoption', 'update')),
      uploaded_by TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (animal_id) REFERENCES animals(id),
      FOREIGN KEY (uploaded_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS animal_updates (
      id TEXT PRIMARY KEY,
      animal_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      update_type TEXT DEFAULT 'comment' CHECK(update_type IN ('comment', 'status_change', 'volunteer', 'rescue', 'adoption', 'verification')),
      message TEXT DEFAULT '',
      old_status TEXT DEFAULT '',
      new_status TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (animal_id) REFERENCES animals(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS adoptions (
      id TEXT PRIMARY KEY,
      animal_id TEXT NOT NULL,
      adopter_id TEXT NOT NULL,
      verification_image TEXT DEFAULT '',
      adopter_note TEXT DEFAULT '',
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'verified', 'rejected')),
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (animal_id) REFERENCES animals(id),
      FOREIGN KEY (adopter_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      animal_id TEXT,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'info' CHECK(type IN ('info', 'alert', 'rescue', 'adoption', 'nearby')),
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      animal_id TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (animal_id) REFERENCES animals(id),
      UNIQUE(user_id, animal_id)
    );

    CREATE INDEX IF NOT EXISTS idx_animals_location ON animals(latitude, longitude);
    CREATE INDEX IF NOT EXISTS idx_animals_status ON animals(status);
    CREATE INDEX IF NOT EXISTS idx_animals_type ON animals(animal_type);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
    CREATE INDEX IF NOT EXISTS idx_animal_images_animal ON animal_images(animal_id);
    CREATE INDEX IF NOT EXISTS idx_animal_updates_animal ON animal_updates(animal_id);
  `);

  // Seed demo data if empty
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (userCount.count === 0) {
    seedDemoData(db);
  }
}

function seedDemoData(db) {
  const { v4: uuidv4 } = require('uuid');
  const bcrypt = require('bcryptjs');

  const hashedPassword = bcrypt.hashSync('demo123', 10);

  // Create demo users
  const users = [
    { id: uuidv4(), name: 'Priya Sharma', email: 'priya@demo.com', role: 'user', lat: 12.9716, lng: 77.5946 },
    { id: uuidv4(), name: 'Rahul Patel', email: 'rahul@demo.com', role: 'user', lat: 12.9816, lng: 77.6046 },
    { id: uuidv4(), name: 'Animal Aid NGO', email: 'ngo@demo.com', role: 'ngo', lat: 12.9616, lng: 77.5846 },
    { id: uuidv4(), name: 'Admin User', email: 'admin@demo.com', role: 'admin', lat: 12.9716, lng: 77.5946 },
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password, role, location_lat, location_lng, reputation_score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const user of users) {
    insertUser.run(user.id, user.name, user.email, hashedPassword, user.role, user.lat, user.lng, Math.floor(Math.random() * 100) + 10);
  }

  // Create demo animals
  const animals = [
    {
      id: uuidv4(), reporter_id: users[0].id, type: 'dog', breed: 'Indian Pariah', age: '~2 years',
      gender: 'male', color: 'Brown', size: 'medium', status: 'reported',
      injured: 1, urgent: 1, friendly: 0,
      lat: 12.9726, lng: 77.5956, address: 'MG Road, Bangalore',
      indoor_outdoor: 'outdoor', location_detail: 'Roadside',
      description: 'Injured stray dog found near MG Road bus stop. Limping on left hind leg, needs immediate vet attention.'
    },
    {
      id: uuidv4(), reporter_id: users[1].id, type: 'cat', breed: 'Unknown', age: '~6 months',
      gender: 'female', color: 'Orange Tabby', size: 'small', status: 'available_adoption',
      injured: 0, urgent: 0, friendly: 1,
      lat: 12.9686, lng: 77.5916, address: 'Cubbon Park, Bangalore',
      indoor_outdoor: 'outdoor', location_detail: 'Park',
      description: 'Friendly kitten found at Cubbon Park. Very affectionate, eating well. Ready for a forever home!'
    },
    {
      id: uuidv4(), reporter_id: users[2].id, type: 'dog', breed: 'Labrador Mix', age: '~4 years',
      gender: 'female', color: 'Golden', size: 'large', status: 'fostered',
      injured: 0, urgent: 0, friendly: 1, pregnant: 1,
      lat: 12.9756, lng: 77.5886, address: 'Indiranagar, Bangalore',
      indoor_outdoor: 'indoor', location_detail: 'Temporary foster home',
      description: 'Pregnant lab mix being fostered. Expected to deliver in 2 weeks. Looking for permanent adoption after pups are weaned.'
    },
    {
      id: uuidv4(), reporter_id: users[0].id, type: 'dog', breed: 'Mixed', age: '~3 months',
      gender: 'unknown', color: 'Black and White', size: 'small', status: 'reported',
      injured: 0, hungry: 1, urgent: 0, friendly: 1, with_babies: 0,
      lat: 12.9646, lng: 77.5976, address: 'Koramangala, Bangalore',
      indoor_outdoor: 'outdoor', location_detail: 'Market',
      description: 'Three puppies spotted near Koramangala market. Seem hungry but otherwise healthy. Need food and shelter.'
    },
    {
      id: uuidv4(), reporter_id: users[1].id, type: 'bird', breed: 'Pigeon', age: 'Unknown',
      gender: 'unknown', color: 'Grey', size: 'small', status: 'rescued',
      injured: 1, urgent: 0, friendly: 0,
      lat: 12.9796, lng: 77.5906, address: 'Brigade Road, Bangalore',
      indoor_outdoor: 'outdoor', location_detail: 'Roadside',
      description: 'Injured pigeon with a broken wing. Has been rescued and taken to Blue Cross vet clinic.'
    },
    {
      id: uuidv4(), reporter_id: users[2].id, type: 'cat', breed: 'Persian Mix', age: '~1 year',
      gender: 'male', color: 'White', size: 'medium', status: 'lost',
      injured: 0, urgent: 1, friendly: 1,
      lat: 12.9706, lng: 77.6006, address: 'Whitefield, Bangalore',
      indoor_outdoor: 'outdoor', location_detail: 'Roadside',
      description: 'Lost Persian mix cat. Responds to name "Snowball". Has a blue collar. Please contact if found!'
    },
  ];

  const insertAnimal = db.prepare(`
    INSERT INTO animals (id, reporter_id, animal_type, breed, approx_age, gender, color, size, status,
      condition_injured, condition_sick, condition_hungry, condition_pregnant, condition_with_babies,
      condition_aggressive, condition_friendly, condition_urgent,
      latitude, longitude, address, indoor_outdoor, location_detail, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const a of animals) {
    insertAnimal.run(
      a.id, a.reporter_id, a.type, a.breed, a.age, a.gender, a.color, a.size, a.status,
      a.injured || 0, a.sick || 0, a.hungry || 0, a.pregnant || 0, a.with_babies || 0,
      a.aggressive || 0, a.friendly || 0, a.urgent || 0,
      a.lat, a.lng, a.address, a.indoor_outdoor, a.location_detail, a.description
    );
  }
}

export default getDb;
