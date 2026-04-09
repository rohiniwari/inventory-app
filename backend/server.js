
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
app.use(cors());
app.use(express.json());

const db = new Database('database.db');

// Tables
db.prepare(`CREATE TABLE IF NOT EXISTS suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  city TEXT
)`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  supplier_id INTEGER,
  product_name TEXT,
  quantity INTEGER,
  price REAL,
  FOREIGN KEY(supplier_id) REFERENCES suppliers(id)
)`).run();

// Root route
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// APIs
app.post("/supplier", (req, res) => {
  const { name, city } = req.body;
  const result = db.prepare("INSERT INTO suppliers (name, city) VALUES (?, ?)").run(name, city);
  res.json({ id: result.lastInsertRowid });
});

app.post("/inventory", (req, res) => {
  const { supplier_id, product_name, quantity, price } = req.body;

  if (quantity < 0 || price <= 0) {
    return res.status(400).json({ error: "Invalid values" });
  }

  const supplier = db.prepare("SELECT * FROM suppliers WHERE id=?").get(supplier_id);
  if (!supplier) return res.status(400).json({ error: "Supplier not found" });

  const result = db.prepare(
    "INSERT INTO inventory (supplier_id, product_name, quantity, price) VALUES (?, ?, ?, ?)"
  ).run(supplier_id, product_name, quantity, price);

  res.json({ id: result.lastInsertRowid });
});

app.get("/inventory", (req, res) => {
  const rows = db.prepare("SELECT * FROM inventory").all();
  res.json(rows);
});

app.get("/inventory-summary", (req, res) => {
  const rows = db.prepare(`
    SELECT s.name, SUM(i.quantity * i.price) as total_value
    FROM suppliers s
    JOIN inventory i ON s.id = i.supplier_id
    GROUP BY s.name
    ORDER BY total_value DESC
  `).all();

  res.json(rows);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
