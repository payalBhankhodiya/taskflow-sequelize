import { DataTypes, Sequelize } from "sequelize";
import sequelize from "../utils/db.js";

const ActivityLog = sequelize.define(
  "Activity_log",
  {
    log_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    task_id: DataTypes.INTEGER,
    action_type: DataTypes.STRING,
    
    changed_by: {
      type: DataTypes.TEXT,
      defaultValue: Sequelize.literal("CURRENT_USER"),
    },
    changed_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },

    
    old_data: DataTypes.JSONB,
    new_data: DataTypes.JSONB,
  },
  {
    tableName: "activity_log",
    timestamps: false,
  },
);

export default ActivityLog;
