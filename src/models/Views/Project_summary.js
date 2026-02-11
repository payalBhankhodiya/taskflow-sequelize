import { DataTypes } from "sequelize";
import sequelize from "../../utils/db.js";

const ProjectSummary = sequelize.define(
  "Project_summary",
  {
    project_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    project_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    owner_name: {
      type: DataTypes.STRING(100),
    },
    task_count_by_status: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    member_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    timestamps: false,
    tableName: "project_summary",
  },
);

export default ProjectSummary;


