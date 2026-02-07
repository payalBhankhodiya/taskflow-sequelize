const ProjectSummary = sequelize.define(
  "Project_summary",
  {
    project_id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
    },
    owner_name: {
      type: Sequelize.STRING,
    },
    task_count: {
      type: Sequelize.INTEGER,
    },
    member_count: {
      type: Sequelize.INTEGER,
    },
  },
  {
    timestamps: false,
    tableName: "project_summary",
  }
);

export default ProjectSummary;
