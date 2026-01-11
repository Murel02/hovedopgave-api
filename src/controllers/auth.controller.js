const pool = require("../db/pool");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

function generateToken() {
  // 32 bytes -> 64 hex chars
  return crypto.randomBytes(32).toString("hex");
}

async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "username and password are required" });
    }

    const [users] = await pool.execute(
      "SELECT id, username, password_hash FROM users WHERE username = ?",
      [username]
    );

    if (users.length === 0) {
      // undgå at afsløre om username findes
      return res.status(401).json({ error: "invalid credentials" });
    }

    const user = users[0];
    const ok = await bcrypt.compare(password, user.password_hash);

    if (!ok) {
      return res.status(401).json({ error: "invalid credentials" });
    }

    const token = generateToken();

    // (valgfrit) sæt udløb fx 7 dage:
    // expires_at = NOW() + INTERVAL 7 DAY
    await pool.execute(
      "INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))",
      [user.id, token]
    );

    return res.json({
      message: "login ok",
      token,
      user: { id: user.id, username: user.username },
    });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;

    if (!token) {
      return res.status(400).json({ error: "missing bearer token" });
    }

    await pool.execute("DELETE FROM sessions WHERE token = ?", [token]);

    return res.json({ message: "logged out" });
  } catch (err) {
    return next(err);
  }
}

module.exports = { login, logout };
