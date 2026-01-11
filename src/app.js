const express = require("express");
const cors = require("cors");
const path = require("path");
const cookieParser = require("cookie-parser");
const uiRoutes = require("./routes/ui.routes");

const usersRoutes = require("./routes/users.routes");
const tasksRoutes = require("./routes/tasks.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use(cookieParser());
app.use(express.urlencoded({ extended: true })); // til HTML forms

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Health check
app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/auth", authRoutes);

app.use("/", uiRoutes);

app.use("/users", usersRoutes);
app.use("/tasks", tasksRoutes);

// Simple error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

module.exports = app;
