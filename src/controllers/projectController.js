import { Sequelize } from "sequelize";
import sequelize from "../utils/db.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Label from "../models/Label.js";

// GET all projects
const findAllProjects = async (req, res) => {
  try {
    const projects = await Project.findAll();
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch projects", error });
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

  const transaction = await sequelize.transaction(); // BEGIN

  try {
    const project = await Project.create(projectData, { transaction });

    const labels = await Label.bulkCreate(
      initialLabels.map((l) => ({
        ...l,
        project_id: project.id,
      })),
      { transaction, returning: true },
    );

    const tasks = await Task.bulkCreate(
      initialTasks.map((t) => ({
        ...t,
        project_id: project.id,
      })),
      { transaction, returning: true },
    );

    await transaction.commit(); // COMMIT

    return res.status(200).json({
      project,
      labels,
      tasks,
    });
  } catch (error) {
    await transaction.rollback(); // ROLLBACK

    console.error("Transaction failed:", error);
    console.log(error);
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

export default {
  findAllProjects,
  findById,
  createProject,
  updateProject,
  deleteProject,
  getProjectsWithTaskCounts,
  createProjectWithSetup,
  archiveProject,
};
