const pool = require("../db/pool");

async function createTask(req, res, next) {
  try {
    const userId = req.user.userId;
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ error: "title is required" });
    }

    const [result] = await pool.execute(
      "INSERT INTO tasks (user_id, title, description) VALUES (?, ?, ?)",
      [userId, title, description || null]
    );
    return res.status(201).json({
      id: result.insertId,
      userId,
      title,
      description: description || null,
      status: "todo",
    });
  } catch (err) {
    return next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const id = Number(req.params.id);
    let { title, description, status } = req.body;

    if (!id) {
      return res.status(400).json({ error: "invalid task id" });
    }

    const allowedStatus = ["todo", "doing", "done"];
    if (status && !allowedStatus.includes(status)) {
      return res.status(400).json({ error: "invalid status value" });
    }

    // mysql2 må ikke få undefined som parameter → lav det om til null
    title = title ?? null;
    description = description ?? null;
    status = status ?? null;

    // (valgfrit men smart) kræv at man sender mindst ét felt
    if (title === null && description === null && status === null) {
      return res.status(400).json({ error: "no fields to update" });
    }

    const userId = req.user.userId;

    const [result] = await pool.execute(
      `
        UPDATE tasks
        SET
            title = COALESCE(?, title),
            description = COALESCE(?, description),
            status = COALESCE(?, status)
        WHERE id = ? AND user_id = ?
        `,
      [title, description, status, id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "task not found" });
    }

    return res.json({ message: "task updated" });
  } catch (err) {
    return next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const id = Number(req.params.id);

    const userId = req.user.userId;

    const [result] = await pool.execute(
      "DELETE FROM tasks WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "task not found" });
    }

    return res.json({ message: "task deleted" });
  } catch (err) {
    return next(err);
  }
}

async function getMyTasks(req, res, next) {
  try {
    const userId = req.user.userId;

    const [rows] = await pool.execute(
      "SELECT id, user_id AS userId, title, description, status, created_at, updated_at FROM tasks WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createTask,
  updateTask,
  deleteTask,
  getMyTasks,
};
