// index.js
const express = require('express');
const setupDatabase = require('./database.js');

const app = express();
const port = process.env.PORT || 3000;

// A global variable to hold our database connection
let db;

// The main API route for progress tracking
app.get('/api/progress/:userId', async (req, res) => {
  if (!db) {
    return res.status(503).json({ error: "Database not ready" });
  }

  const { userId } = req.params;

  try {
    // We use db.get() for queries that return a single row
    const totalRes = await db.get(
      'SELECT COUNT(*) as count FROM tasks WHERE user_id = ?',
      [userId]
    );

    const completedRes = await db.get(
      "SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'completed'",
      [userId]
    );

    const total = totalRes.count;
    const completed = completedRes.count;

    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    res.json({
      userId,
      totalTasks: total,
      completedTasks: completed,
      progress: `${progress}%`
    });
  } catch (err) {
    console.error(err); // Log the error for debugging
    res.status(500).json({ error: "Something went wrong" });
  }
});

// A simple root route to check if the server is running
app.get('/', (req, res) => {
    res.send('BAG Technologies Progress Tracker API is running!');
});


// Start the server only after the database is ready
async function startServer() {
  db = await setupDatabase();
  app.listen(port, () => {
    console.log(`Server is listening at http://localhost:${port}`);
  });
}

startServer();