import express from "express";
import mysql from "mysql2";
import multer from "multer";
import cors from "cors";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "uploads")),
  filename: (req, file, cb) => cb(null, Date.now() + "_" + file.originalname),
});
const upload = multer({ storage });

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Hema@0410",
  database: "school_db",
});

db.connect((err) => {
  if (err) throw err;
  console.log("MySQL connected");
});

// API route to submit form
app.post("/api/school", upload.single("schoolimage"), (req, res) => { console.log(req.body);
  const { name, email, phonenumber } = req.body;
  const schoolimage = req.file ? req.file.filename : null;

  if (!name || !email || !phonenumber || !schoolimage) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const query =
    "INSERT INTO schools (name, email, phonenumber, schoolimage) VALUES (?, ?, ?, ?)";
  db.query(query, [name, email, phonenumber, schoolimage], (err, result) => { console.log(err);
    if (err) return res.status(500).json({ message: "Database error", error: err });
    res.json({ message: "Form submitted successfully", id: result.insertId });
  });
});
// GET all school entries
app.get("/api/school", (req, res) => {
  const query = "SELECT * FROM schools";
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error", error: err });
    res.json(results);
  });
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
