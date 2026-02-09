import sequelize from "../utils/db.js";
import { DataTypes } from "sequelize";
import Project from "./Project.js";
import User from "./User.js";

const Task = sequelize.define(
  "Task",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    project_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    assignee_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("todo", "in_progress", "review", "done"),
      defaultValue: "todo",
    },
    priority: {
      type: DataTypes.ENUM("low", "medium", "high", "urgent"),
      defaultValue: "medium",
    },
    due_date: {
      type: DataTypes.DATE,
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {},
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "tasks",
    timestamps: false,
  },
);

Task.belongsTo(Project, {
  foreignKey: "project_id",
  as: "project",
});

Task.belongsTo(User, {
  foreignKey: "assignee_id",
  as: "assignee",
});

export default Task;

// export async function up(queryInterface, Sequelize) {
//   await queryInterface.addColumn("tasks", "metadata", {
//     type: Sequelize.JSON,
//     allowNull: true,
//   });
// }
