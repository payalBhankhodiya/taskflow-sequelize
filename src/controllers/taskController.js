import { Sequelize } from "sequelize";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import Label from "../models/Label.js";
import Task_label from "../models/Task_label.js";

// GET all tasks
const findAllTasks = async (req, res) => {
  try {
    const tasks = await Task.findAll();
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch tasks", error });
  }
};

// GET by id
const findById = async (req, res) => {
  const id = req.params.id;
  try {
    const task = await Task.findByPk(id, {
      include: [
        {
          model: Project,
          attributes: ["name"],
          as: "project",
        },
        {
          model: User,
          attributes: ["username"],
          as: "assignee",
        },
        {
          model: Label,
          attributes: ["name"],
          as: "Labels",
          through: { attributes: [] },
        },
      ],
    });
    if (task) {
      res.status(200).json(task);
    } else {
      res.status(404).json({ message: `Cannot find task with id=${id}.` });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch task", error });
  }
};

// GET by project_id
const getTasksByProject = async (req, res) => {
  const project_id = req.params.project_id;
  try {
    const task = await Task.findAll({
      where: {
        project_id: project_id,
      },
    });
    if (task) {
      res.status(200).json(task);
    } else {
      res
        .status(404)
        .json({ message: `Cannot find task with project_id=${project_id}.` });
    }
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch task", error });
  }
};

// GET by assignee_id
const getTasksByAssignee = async (req, res) => {
  const assignee_id = req.params.assignee_id;
  try {
    const task = await Task.findAll({
      where: {
        assignee_id: assignee_id,
      },
    });
    if (task) {
      res.status(200).json(task);
    } else {
      res
        .status(404)
        .json({ message: `Cannot find task with assignee_id=${assignee_id}.` });
    }
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch task", error });
  }
};

// Update task
const updateTask = async (req, res) => {
  const { id } = req.params;

  try {
    const [updatedRows] = await Task.update(req.body, { where: { id } });

    if (updatedRows === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    const updatedTask = await Task.findByPk(id);

    res.status(200).json({
      message: "Task updated successfully",
      data: updatedTask,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating task",
      error: error.message,
    });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  const { id } = req.params;

  try {
    const deletedRow = await Task.destroy({
      where: {
        id: id,
      },
    });

    if (deletedRow === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ message: "Task deleted successfully", id });
  } catch (error) {
    console.error("Error deleting task:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

// Create task
const createTask = async (req, res) => {
  try {
    const newProject = await Task.create({
      title: req.body.title,
      description: req.body.description,
      project_id: req.body.project_id,
      assignee_id: req.body.assignee_id,
      status: req.body.status,
      priority: req.body.priority,
      due_date: req.body.due_date,
    });
    return res.status(201).json({ user: newProject });
  } catch (error) {
    console.error("Creating task error : ", error);
    return res.status(500).json({ error: error.message });
  }
};

// ADD label from task
const addLabel = async (req, res) => {
  const { task_id, label_id } = req.params;
  try {
    const task = await Task.findByPk(task_id);
    const label = await Label.findByPk(label_id);

    if (!task || !label) {
      return res.status(404).send({ message: "Task or Label not found!" });
    }

    const response = await Task_label.create({
      task_id: task_id,
      label_id: label_id,
    });

    res
      .status(200)
      .send({ message: "Label added to task successfully!", data: response });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// REMOVE label from task
const removeLabel = async (req, res) => {
  const { task_id, label_id } = req.params;

  try {
    const task = await Task.findByPk(task_id);
    const label = await Label.findByPk(label_id);

    if (!task || !label) {
      return res.status(404).send({ message: "Task or Label not found!" });
    }

    const deleted = await Task_label.destroy({
      where: {
        task_id,
        label_id,
      },
    });

    if (!deleted) {
      return res
        .status(404)
        .send({ message: "Label not associated with this task!" });
    }

    res.status(200).send({
      message: "Label removed from task successfully!",
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Tasks by label
const getTasksByLabel = async (req, res) => {
  const { label_id } = req.params;

  try {
    const tasks = await Task_label.findAll({
      where: { label_id },
      include: [
        {
          model: Task,
          attributes: [
            "id",
            "title",
            "description",
            "project_id",
            "assignee_id",
            "status",
            "priority",
            "due_date",
          ],
        },
      ],
    });

    if (!tasks || tasks.length === 0) {
      return res.status(404).json({
        message: `No tasks found for label_id=${label_id}.`,
      });
    }

    res.status(200).json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch tasks by label",
      error: error.message,
    });
  }
};

const getProjectTaskStats = async (req, res) => {
  const { project_id } = req.params;

  try {
    const response = await Task.findAll({
      attributes: [
        "status",
        [Sequelize.fn("COUNT", Sequelize.col("id")), "count"],
      ],
      where: { project_id },
      group: ["status"],
    });

    if (response) {
      res.status(200).json(response);
    } else {
      res.status(404).json({
        message: `Cannot find the tasks with project_id = ${project_id}`,
      });
    }
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .json({ message: `Internal server error`, error: error.message });
  }
};

const getProjectMemberStats = async (req, res) => {
  const { project_id } = req.params;

  try {
    const response = await Task.findAll({
      include: [
        {
          model: User,
          attributes: ["id", "username"],
          as: "assignee",
        },
      ],

      attributes: [
        [Sequelize.fn("COUNT", Sequelize.col("Task.id")), "task_count"],
      ],

      where: { project_id },
      group: ["assignee.id", "assignee.username"],
    });
    if (response) {
      res.status(200).json(response);
    } else {
      res.status(404).json({
        message: `Cannot find the tasks with project_id = ${project_id}`,
      });
    }
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .json({ message: `Internal server error`, error: error.message });
  }
};

import Op from "sequelize";
import sequelize from "../utils/db.js";

const searchTasks = async (req, res) => {
  try {
    const {
      project_id,
      assignee_id,
      status,
      priority,
      dueDateFrom,
      dueDateTo,
      searchTerm,
      labels,
    } = req.query;

    const where = {};
    const include = [];

    if (project_id) {
      where.project_id = project_id;
    }

    if (assignee_id) {
      where.assignee_id = assignee_id;
    }

    if (status) {
      where.status = {
        [Op.in]: Array.isArray(status) ? status : [status],
      };
    }

    if (priority) {
      where.priority = {
        [Op.in]: Array.isArray(priority) ? priority : [priority],
      };
    }

    if (dueDateFrom || dueDateTo) {
      where.due_date = {};
      if (dueDateFrom) {
        where.due_date[Op.gte] = dueDateFrom;
      }
      if (dueDateTo) {
        where.due_date[Op.lte] = dueDateTo;
      }
    }

    if (searchTerm) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${searchTerm}%` } },
        { description: { [Op.iLike]: `%${searchTerm}%` } },
      ];
    }

    if (labels) {
      include.push({
        model: Task_label,
        required: true,
        where: {
          label_id: {
            [Op.in]: Array.isArray(labels) ? labels : [labels],
          },
        },
        attributes: [],
      });
    }

    const tasks = await Task.findAll({
      where,
      include,
      distinct: true,
    });

    res.status(200).json(tasks);
  } catch (error) {
    console.log(error);
    console.error("Error executing query:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get the most recently created task for each project
const getLatestTaskPerProject = async (req, res) => {
  try {
    const tasks = await Task.findAll({
      where: {
        created_at: {
          [Op.eq]: Sequelize.literal(`
          (
            SELECT MAX(t2."created_at")
            FROM "Tasks" t2
            WHERE t2."project_id" = "Task"."project_id"
          )
        `),
        },
      },
      include: [
        {
          model: Project,
          attributes: ["id", "name"],
          as: "projects",
        },
      ],
      order: [
        ["project_id", "ASC"],
        ["created_at", "DESC"],
      ],
    });
    return res.status(200).json(tasks);
  } catch (error) {
    console.error("error getting:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

// Transfer task
const transferTasks = async (req, res) => {
  const project_id = Number(req.params.project_id);
  const fromUserId = Number(req.params.fromUserId);
  const toUserId = Number(req.params.toUserId);

  const transaction = await sequelize.transaction();

  try {
    // 1. Verify both users exist
    const [fromUser, toUser] = await Promise.all([
      User.findByPk(fromUserId, { transaction }),
      User.findByPk(toUserId, { transaction }),
    ]);

    if (!fromUser || !toUser) {
      throw new Error("One or both users not found");
    }

    // 2. Verify the project exists
    const project = await Project.findByPk(project_id, { transaction });
    if (!project) {
      throw new Error("Project not found");
    }

    // 3. Update matching tasks
    const [updatedCount] = await Task.update(
      { assignee_id: toUserId },
      {
        where: {
          project_id,
          assignee_id: fromUserId,
        },
        transaction,
      },
    );

    await transaction.commit();

    return res.status(200).json({
      transferredTasks: updatedCount,
      message: "All matching tasks transferred successfully",
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Task transfer error:", error);

    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

// bulk insert with transaction
const bulkCreateTasks = async (req, res) => {
  const { project_id } = req.params;
  const { tasksArray = [] } = req.body;

  if (!Array.isArray(tasksArray) || tasksArray.length === 0) {
    return res.status(400).json({
      message: "tasksArray must be a non-empty array",
    });
  }

  const transaction = await sequelize.transaction();

  try {

   const createdTasks = await Task.bulkCreate(
      tasksArray.map((t) => ({
        ...t,
        project_id: project_id,
      })),
      { transaction, returning: true },
    );

    await transaction.commit();

    return res.status(201).json({
      success: true,
      data: createdTasks,
    });
  } catch (error) {
    await transaction.rollback();

    console.error("cannot create bulk of tasks:", error);

    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export default {
  findAllTasks,
  findById,
  getTasksByProject,
  getTasksByAssignee,
  updateTask,
  deleteTask,
  createTask,
  addLabel,
  removeLabel,
  getTasksByLabel,
  getProjectTaskStats,
  getProjectMemberStats,
  searchTasks,
  getLatestTaskPerProject,
  transferTasks,
  bulkCreateTasks
};
