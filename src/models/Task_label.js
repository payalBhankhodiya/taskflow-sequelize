import sequelize from "../utils/db.js";
import { DataTypes } from "sequelize";


const Task_label = sequelize.define(
    "Task_label",
    {
        task_id: {
            type: DataTypes.INTEGER,
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            primaryKey:true,
            references: {
                model: 'tasks',
                key: 'id'
            }
        },
        label_id: {
            type: DataTypes.INTEGER,
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            primaryKey: true,
            references: {
                model: 'labels',
                key: 'id'
            }
        }
    },
    {
        tableName: 'task_labels',
        timestamps: false
    }
);
export default Task_label;