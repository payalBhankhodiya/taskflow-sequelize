import { DataTypes, Sequelize } from "sequelize";
import sequelize from "../utils/db.js";

const ActivityLog = sequelize.define(
  "Activity_log",
  {
    log_id: DataTypes.INTEGER,
    task_id: DataTypes.INTEGER,
    action_type: DataTypes.STRING,
    changed_by: {
      type: DataTypes.TEXT,
      defaultValue: Sequelize.literal("CURRENT_USER"),
    },
    changed_at: {
      type: DataTypes.TIMESTAMP,
      defaultValue: DataTypes.NOW,
    },

    old_data: DataTypes.JSONB,
    new_data: DataTypes.JSONB,
  },
  {
    tableName: "activity_log",
    timestamps: true,
  },
);

export default ActivityLog;
