const pool = require("../db/pool");

async function requireAuth(req, res, next) {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: "missing bearer token" });
    }

    const [rows] = await pool.execute(
      `
      SELECT s.user_id AS userId, u.username
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token = ? AND (s.expires_at IS NULL OR s.expires_at > NOW())
      `,
      [token]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "invalid or expired token" });
    }

    req.user = rows[0]; // { userId, username }
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = requireAuth;
