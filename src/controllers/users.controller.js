const pool = require("../db/pool");
const bcrypt = require("bcrypt");

async function createUser(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "username and password are required" });
    }

    if (username.length < 3) {
      return res
        .status(400)
        .json({ error: "username must be at least 3 characters" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      "INSERT INTO users (username, password_hash) VALUES (?, ?)",
      [username, passwordHash]
    );

    return res.status(201).json({ id: result.insertId, username });
  } catch (err) {
    // Duplicate username
    if (err && err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "username already exists" });
    }
    return next(err);
  }
}

async function getUserById(req, res, next) {
  try {
    const id = Number(req.params.id);

    const [rows] = await pool.execute(
      "SELECT id, username, created_at FROM users WHERE id = ?",
      [id]
    );

    if (rows.length === 0)
      return res.status(404).json({ error: "user not found" });

    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
}

module.exports = { createUser, getUserById };
