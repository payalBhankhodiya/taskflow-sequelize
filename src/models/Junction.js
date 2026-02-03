import Task from "./Task.js";
import Label from "./Label.js";
import Project from "./Project.js";
import Task_label from "./Task_label.js";
import User from "./User.js";

Task.belongsToMany(Label, {
  through: Task_label,
  foreignKey: "task_id",
});

Label.belongsToMany(Task, {
  through: Task_label,
  foreignKey: "label_id",
});

Task_label.belongsTo(Task, {
  foreignKey: "task_id",
});

Task_label.belongsTo(Label, {
  foreignKey: "label_id",
});

Project.hasMany(Task, {
  foreignKey: "project_id",
  as: "tasks",
});

Task.belongsTo(Project, {
  foreignKey: "project_id",
  as: "projects",
});

User.hasMany(Task, {
  foreignKey: "assignee_id",
  as: "tasks",
});




