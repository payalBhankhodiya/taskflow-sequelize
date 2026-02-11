import { DataTypes } from "sequelize";
import sequelize from "../../utils/db.js";

const UserWorkload = sequelize.define(
  "UserWorkload",
  {
    user_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    username: DataTypes.STRING,
    total_tasks: DataTypes.INTEGER,
    overdue_tasks: DataTypes.INTEGER,
    due_this_week: DataTypes.INTEGER,
  },
  {
    tableName: "user_workload",
    timestamps: false,
  },
);

export default UserWorkload;
