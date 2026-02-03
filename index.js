import express from "express";
import sequelize from "./src/utils/db.js";
import "./src/models/index.js";
import userRoutes from "./src/routes/userRoutes.js";
import projectRoutes from "./src/routes/projectRoutes.js";
import taskRoutes from "./src/routes/taskRoutes.js";

const app = express();
const PORT = 9000;

app.use(express.json());

app.use("/api/users", userRoutes);

app.use("/api/projects", projectRoutes);

app.use("/api/tasks", taskRoutes);

// Database connection
(async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected!");

    await sequelize.sync();
    console.log("Database synced!");

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
})();
