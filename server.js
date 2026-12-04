
const express = require("express");
const initSqlJs = require("sql.js");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const databaseFolder = path.join(__dirname, "database");
const databaseFile = path.join(databaseFolder, "tracker.db");

if (!fs.existsSync(databaseFolder)) {
  fs.mkdirSync(databaseFolder, { recursive: true });
}

let db;

function saveDatabase() {
  const data = db.export();
  fs.writeFileSync(databaseFile, Buffer.from(data));
}

function isValidGitHubUrl(value) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "github.com" &&
      /^\/[^/]+\/[^/]+\/?$/.test(url.pathname)
    );
  } catch {
    return false;
  }
}

async function startServer() {
  const SQL = await initSqlJs();

  if (fs.existsSync(databaseFile)) {
    const fileBuffer = fs.readFileSync(databaseFile);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS deliverables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      github_url TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'Pending',
      feedback TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  saveDatabase();
  console.log("SQLite database connected successfully!");

  app.get("/api/deliverables", (req, res) => {
    try {
      const result = db.exec(
        "SELECT * FROM deliverables ORDER BY id DESC"
      );

      const records = result.length
        ? result[0].values.map(row => {
            const record = {};
            result[0].columns.forEach((column, index) => {
              record[column] = row[index];
            });
            return record;
          })
        : [];

      res.json(records);
    } catch (error) {
      res.status(500).json({ error: "Unable to fetch deliverables." });
    }
  });

  app.post("/api/deliverables", (req, res) => {
    const { title, github_url, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Title is required." });
    }

    if (!github_url || !isValidGitHubUrl(github_url)) {
      return res.status(400).json({
        error: "Please enter a valid GitHub repository URL."
      });
    }

    try {
      db.run(
        `INSERT INTO deliverables
         (title, github_url, description)
         VALUES (?, ?, ?)`,
        [title.trim(), github_url.trim(), description || ""]
      );

      saveDatabase();

      const result = db.exec(
        "SELECT * FROM deliverables ORDER BY id DESC LIMIT 1"
      );

      const columns = result[0].columns;
      const values = result[0].values[0];
      const record = {};

      columns.forEach((column, index) => {
        record[column] = values[index];
      });

      res.status(201).json(record);
    } catch (error) {
      res.status(500).json({ error: "Unable to save deliverable." });
    }
  });

  app.patch("/api/deliverables/:id/review", (req, res) => {
    const id = Number(req.params.id);
    const { status, feedback } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid deliverable ID." });
    }

    if (!["Approved", "Changes Requested"].includes(status)) {
      return res.status(400).json({ error: "Invalid review status." });
    }

    if (status === "Changes Requested" &&
        (!feedback || !feedback.trim())) {
      return res.status(400).json({
        error: "Feedback is required when requesting changes."
      });
    }

    try {
      const existing = db.exec(
        "SELECT id FROM deliverables WHERE id = ?",
        [id]
      );

      if (!existing.length || !existing[0].values.length) {
        return res.status(404).json({ error: "Deliverable not found." });
      }

      db.run(
        `UPDATE deliverables
         SET status = ?,
             feedback = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [status, feedback ? feedback.trim() : "", id]
      );

      saveDatabase();

      res.json({ message: "Review saved successfully." });
    } catch (error) {
      res.status(500).json({ error: "Unable to save review." });
    }
  });

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch(error => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
