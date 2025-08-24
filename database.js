// database.js
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

// This function will set up our database connection
async function setupDatabase() {
  const db = await open({
    filename: './tasks.db', // This will create a file named tasks.db
    driver: sqlite3.Database
  });

  // This will create the 'tasks' table if it doesn't exist
  // We use IF NOT EXISTS to prevent errors on subsequent runs
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      task_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('pending', 'completed'))
    );
  `);

  // Let's add some sample data for demonstration
  // We'll check if the table is empty before inserting
  const count = await db.get('SELECT COUNT(*) as count FROM tasks');
  if (count.count === 0) {
    console.log('Seeding database with initial data...');
    await db.run("INSERT INTO tasks (user_id, title, status) VALUES (?, ?, ?)", [123, 'Complete Module 1', 'completed']);
    await db.run("INSERT INTO tasks (user_id, title, status) VALUES (?, ?, ?)", [123, 'Attend Workshop', 'completed']);
    await db.run("INSERT INTO tasks (user_id, title, status) VALUES (?, ?, ?)", [123, 'Submit Project Draft', 'pending']);
    await db.run("INSERT INTO tasks (user_id, title, status) VALUES (?, ?, ?)", [123, 'Final Review', 'pending']);

    await db.run("INSERT INTO tasks (user_id, title, status) VALUES (?, ?, ?)", [456, 'Onboarding Call', 'completed']);
    await db.run("INSERT INTO tasks (user_id, title, status) VALUES (?, ?, ?)", [456, 'Setup Development Environment', 'completed']);
  }
  
  return db;
}

module.exports = setupDatabase;