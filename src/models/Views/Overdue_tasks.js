import { DataTypes } from "sequelize";
import sequelize from "../../utils/db.js";

const OverdueTasks = sequelize.define(
  "Overdue_tasks",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    title: DataTypes.STRING,
    due_date: DataTypes.DATE,
    assignee_id: DataTypes.INTEGER,
    
  },
  {
    tableName: "overdue_tasks",
    timestamps: false,
  },
);

export default OverdueTasks;