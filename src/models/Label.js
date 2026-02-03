import sequelize from "../utils/db.js";
import { DataTypes } from "sequelize";
import Project from "./Project.js";



const Label = sequelize.define(
  "Label",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    color: {
      type: DataTypes.STRING(7),
      defaultValue: "#808080",
    },
    project_id: {
      type: DataTypes.INTEGER,
      references: {
        model: Project,
        key: "id",
      },
    },
  },
  {
    tableName: "labels",
    timestamps: false,
  },
);



export default Label;
