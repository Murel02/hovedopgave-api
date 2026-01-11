const API_BASE = "http://localhost:3000";

function getTokenFromCookie(req) {
  return req.cookies.token || null;
}

async function showLogin(req, res) {
  const token = getTokenFromCookie(req);
  if (token) return res.redirect("/tasks");
  return res.render("login", { error: null });
}

async function handleLogin(req, res) {
  try {
    const { username, password } = req.body;

    const r = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await r.json();

    if (!r.ok) {
      return res
        .status(r.status)
        .render("login", { error: data.error || "Login failed" });
    }

    // gem token i cookie (simpelt)
    res.cookie("token", data.token, {
      httpOnly: true,
      sameSite: "lax",
    });

    return res.redirect("/tasks");
  } catch (err) {
    console.error(err);
    return res.status(500).render("login", { error: "Server error" });
  }
}

async function handleLogout(req, res) {
  try {
    const token = getTokenFromCookie(req);
    if (token) {
      await fetch(`${API_BASE}/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  } catch (err) {
    console.error(err);
  }

  res.clearCookie("token");
  return res.redirect("/login");
}

async function showTasks(req, res) {
  const token = getTokenFromCookie(req);
  if (!token) return res.redirect("/login");

  const r = await fetch(`${API_BASE}/tasks/my`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (r.status === 401) {
    res.clearCookie("token");
    return res.redirect("/login");
  }

  const tasks = await r.json();
  return res.render("tasks", { tasks });
}

async function createTaskFromForm(req, res) {
  const token = getTokenFromCookie(req);
  if (!token) return res.redirect("/login");

  const { title, description } = req.body;

  await fetch(`${API_BASE}/tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ title, description }),
  });

  return res.redirect("/tasks");
}

async function updateTaskStatusFromForm(req, res) {
  const token = getTokenFromCookie(req);
  if (!token) return res.redirect("/login");

  const id = req.params.id;
  const { status } = req.body;

  await fetch(`${API_BASE}/tasks/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });

  return res.redirect("/tasks");
}

async function deleteTaskFromForm(req, res) {
  const token = getTokenFromCookie(req);
  if (!token) return res.redirect("/login");

  const id = req.params.id;

  await fetch(`${API_BASE}/tasks/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.redirect("/tasks");
}

module.exports = {
  showLogin,
  handleLogin,
  handleLogout,
  showTasks,
  createTaskFromForm,
  updateTaskStatusFromForm,
  deleteTaskFromForm,
};
