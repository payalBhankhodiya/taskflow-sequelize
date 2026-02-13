import { Sequelize, Op } from "sequelize";
import sequelize from "../utils/db.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Label from "../models/Label.js";
import { getPagination, getPagingProjectData } from "../utils/pagination.js";
import ProjectSummary from "../models/Views/Project_summary.js";

// GET all projects
const findAllProjects = async (req, res) => {
  const { page, size, id, name, status, searchTerm } = req.query;
  const { limit, offset } = getPagination(page, size);

  try {
    const where = {};

    if (id) {
      where.id = id;
    }

    if (name) {
      where.name = {
        [Op.iLike]: `%${name}%`,
      };
    }

    if (status) {
      const statusArray = Array.isArray(status) ? status : [status];
      where.status = {
        [Op.in]: statusArray,
      };
    }

    if (searchTerm) {
      where.description = {
        [Op.iLike]: `%${searchTerm}%`,
      };
    }

    const projects = await Project.findAndCountAll({
      where,
      attributes: [
        "id",
        "name",
        "description",
        "owner_id",
        "status",
        "deadline",
        "created_at",
        "updated_at",
        [
          sequelize.literal(`calculate_project_completion("Project"."id")`),
          "completion_percentage",
        ],
      ],
      order: [["created_at", "DESC"]],
      limit,
      offset,
    });

    const response = getPagingProjectData(projects, page, limit);

    res.status(200).json(response);
  } catch (error) {
    console.error("Fetch projects error:", error);
    res.status(500).json({
      message: "Failed to fetch projects",
      error: error.message,
    });
  }
};

// GET by id
const findById = async (req, res) => {
  const id = req.params.id;
  try {
    const project = await Project.findByPk(id);
    if (project) {
      res.status(200).json(project);
    } else {
      res.status(404).json({ message: `Cannot find project with id=${id}.` });
    }
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch project", error });
  }
};

// Create project
const createProject = async (req, res) => {
  try {
    const newProject = await Project.create({
      name: req.body.name,
      description: req.body.description,
      owner_id: req.body.owner_id,
      status: req.body.status,
      deadline: req.body.deadline,
    });
    return res.status(201).json({ user: newProject });
  } catch (error) {
    console.error("Creating project error : ", error);
    return res.status(500).json({ error: error.message });
  }
};

// Update project
const updateProject = async (req, res) => {
  const { id } = req.params;

  try {
    const [updatedRows] = await Project.update(req.body, { where: { id: id } });

    if (updatedRows === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    const updatedProject = await Project.findByPk(id);

    res.status(200).json({
      message: "Project updated successfully",
      data: updatedProject,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating project",
      error: error.message,
    });
  }
};

// Delete user
const deleteProject = async (req, res) => {
  const { id } = req.params;

  try {
    const deletedRow = await Project.destroy({
      where: {
        id: id,
      },
    });

    if (deletedRow === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({ message: "Project deleted successfully", id });
  } catch (error) {
    console.error("Error deleting project:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

async function getProjectsWithTaskCounts(req, res) {
  try {
    const projects = await Project.findAll({
      attributes: [
        "id",
        "name",
        [Sequelize.fn("COUNT", Sequelize.col("tasks.id")), "total_tasks"],
        [
          Sequelize.fn(
            "SUM",
            Sequelize.literal(
              `CASE WHEN tasks.status = 'done' THEN 1 ELSE 0 END`,
            ),
          ),
          "completed_tasks",
        ],
      ],
      include: [
        {
          model: Task,
          as: "tasks",
          attributes: [],
        },
      ],
      group: ["Project.id"],
      raw: true,
    });

    if (projects.length) {
      res.status(200).json(projects);
    } else {
      res.status(404).json({
        message: "Cannot find the projects",
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
}

// Create a project with initial tasks and labels
const createProjectWithSetup = async (req, res) => {
  const { projectData, initialTasks = [], initialLabels = [] } = req.body;
  const transaction = await sequelize.transaction();

  try {
    if (!projectData?.name) {
      return res.status(400).json({ message: "Project name is required" });
    }

    const project = await Project.create(projectData, { transaction });

    const labels = await Label.bulkCreate(
      initialLabels.map(({ id, ...l }) => ({
        ...l,
        project_id: project.id,
      })),
      { transaction, validate: true },
    );

    const tasks = await Task.bulkCreate(
      initialTasks.map(({ id, ...t }) => ({
        ...t,
        project_id: project.id,
      })),
      { transaction, validate: true },
    );

    await transaction.commit();

    return res.status(201).json({ project, labels, tasks });
  } catch (error) {
    await transaction.rollback();

    console.error(error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const archiveProject = async (req, res) => {
  const { project_id } = req.params;

  const transaction = await sequelize.transaction();
  try {
    const [projectUpdated] = await Project.update(
      { status: "archived" },
      {
        where: { id: project_id },
        transaction,
      },
    );

    if (projectUpdated === 0) {
      throw new Error("Project not found");
    }

    const updatedTask = await Task.update(
      { status: "done" },
      {
        where: { id: project_id },
        transaction,
      },
    );

    return res.status(200).json({
      message: "Projects and Tasks updated successfully!!",
    });
  } catch (error) {
    console.error("Transaction failed:", error);
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

// 6.2 View: project_summary
const getProjectSummary = async (req, res) => {
  try {
    const projects = await ProjectSummary.findAll();

    if (projects) {
      res.status(200).json(projects);
    } else {
      res.status(404).json({ message: "project not found: " });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};
// Get project hierarchy with stats
const getProjectReport = async (req, res) => {
  const { project_id } = req.params;

  try {
    const [report] = await sequelize.query(
      `
      WITH project_details AS (
        SELECT id, name, description, owner_id, status, created_at, updated_at
        FROM projects
        WHERE id = :project_id
      ),

      tasks_by_status AS (
        SELECT status, COUNT(*) AS count
        FROM tasks
        WHERE project_id = :project_id
        GROUP BY status
      ),

      tasks_by_assignee AS (
        SELECT 
          u.id AS assignee_id,
          u.username AS assignee_name,
          COUNT(t.id) AS task_count
        FROM tasks t
        JOIN users u ON u.id = t.assignee_id
        WHERE t.project_id = :project_id
        GROUP BY u.id, u.username
      ),

      overdue_tasks AS (
        SELECT COUNT(*) AS overdue_count
        FROM tasks
        WHERE project_id = :project_id
          AND due_date < CURRENT_DATE
          AND status != 'done'
      )

    

      SELECT
        (SELECT row_to_json(project_details) FROM project_details) AS project,
        (SELECT json_agg(tasks_by_status) FROM tasks_by_status) AS tasks_by_status,
        (SELECT json_agg(tasks_by_assignee) FROM tasks_by_assignee) AS tasks_by_assignee,
        (SELECT overdue_count FROM overdue_tasks) AS overdue_tasks
        
      `,
      {
        replacements: { project_id },
        type: sequelize.QueryTypes.SELECT,
      },
    );

    if (!report || !report.project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json(report);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch project report" });
  }
};

export default {
  findAllProjects,
  findById,
  createProject,
  updateProject,
  deleteProject,
  getProjectsWithTaskCounts,
  createProjectWithSetup,
  archiveProject,
  getProjectSummary,
  getProjectReport,
};
