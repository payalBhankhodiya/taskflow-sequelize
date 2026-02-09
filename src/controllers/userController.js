import { Sequelize, Op } from "sequelize";
import sequelize from "../utils/db.js";
import User from "../models/User.js";
import Task from "../models/Task.js";
import getPagination from "../utils/pagination.js";
import getPagingData from "../utils/pagination.js";
//import UserWorkload from "../models/Views/user_workload.js";

// GET all users
const findAllUsers = async (req, res) => {
  const { page, size } = req.query;
  const { limit, offset } = getPagination(page, size);
  try {
    const users = await User.findAndCountAll({
      order: [["created_at", "DESC"]],
      limit,
      offset,
    });
    const response = getPagingData(users, page, limit);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch users", error });
  }
};

// GET by id
const findById = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findByPk(id);
    if (user) {
      res.status(200).json(user);
    } else {
      res.status(404).json({ message: `Cannot find User with id=${id}.` });
    }
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user", error });
  }
};

// GET by email
const findByEmail = async (req, res) => {
  const { email } = req.params;

  try {
    const user = await User.findOne({
      where: {
        email: email,
      },
    });
    if (user) {
      res.status(200).json(user);
    } else {
      res
        .status(404)
        .json({ message: `Cannot find User with email=${email}.` });
    }
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user", error });
  }
};

// Create user
const createUser = async (req, res) => {
  try {
    const newUser = await User.create({
      email: req.body.email,
      username: req.body.username,
      password_hash: req.body.password_hash,
      full_name: req.body.full_name,
      avatar_url: req.body.avatar_url,
    });
    return res.status(201).json({ user: newUser });
  } catch (error) {
    console.error("Creating user error : ", error);
    console.log(error);
    return res.status(500).json({ error: error.message });
  }
};

// Update user
const updateUser = async (req, res) => {
  const { id } = req.params;

  try {
    const [updatedRows] = await User.update(req.body, { where: { id: id } });

    if (updatedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const updatedUser = await User.findByPk(id);

    res.status(200).json({
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error updating user",
      error: error.message,
    });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const deletedRow = await User.destroy({
      where: {
        id: id,
      },
    });

    if (deletedRow === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully", id });
  } catch (error) {
    console.error("Error deleting user:", error);
    console.log(error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

// Get users who have no tasks assigned
const getUnassignedUsers = async (req, res) => {
  const { project_id } = req.params;

  try {
    const users = await User.findAll({
      attributes: ["id", "username"],
      where: {
        id: {
          [Op.notIn]: Sequelize.literal(`
            (
              SELECT assignee_id
              FROM tasks
              WHERE project_id = ${project_id}
            )
          `),
        },
      },
    });

    return res.status(200).json(users);
  } catch (error) {
    console.error("error getting:", error);
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

// Get users who have completed more tasks than the average
const getHighPerformers = async (req, res) => {
  try {
    const users = await User.findAll({
      include: [
        {
          model: Task,
          as: "tasks",
          attributes: [],
          where: { status: "done" },
        },
      ],
      attributes: {
        include: [
          [
            Sequelize.fn("COUNT", Sequelize.col("tasks.id")),
            "completedTaskCount",
          ],
        ],
      },
      group: ["User.id"],
      having: Sequelize.literal(`
        COUNT("tasks"."id") >
        (
          SELECT AVG(task_count)
          FROM (
            SELECT COUNT(*) AS task_count
            FROM "tasks"
            WHERE status = 'done'
            GROUP BY "assignee_id"
          ) sub
        )
      `),
    });

    return res.status(200).json(users);
  } catch (error) {
    console.error("error getting:", error);
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

// view controller
// const getUserWorkload = async (req, res) => {
//   try {
//     const workload = await UserWorkload.findAll({
//       order: [["user_name", "ASC"]],
//     });

//     return res.status(200).json({
//       success: true,
//       data: workload,
//     });
//   } catch (error) {
//     console.error("User workload error:", error);
//     console.log(error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch user workload",
//     });
//   }
// };

// Rank users by task completion within each project
// const getUserRankings = async (req, res) => {
//   const rankedUsers = await User.findAll({
//     include: [
//         {
//           model: Task,
//           as: "tasks",
//           attributes: [],
//           where: { status: "done" },
//         },
//       ],
//     attributes: ["id", " username", [Sequelize.literal(`Rank() OVER (ORDER BY )`)]],
//   });
// };

// Rank users by task completion within each project
const getUserRankings = async (req, res) => {
  const { project_id } = req.params;

  try {
    const rankings = await sequelize.query(
      `
      WITH completed_tasks AS (
        SELECT
          u.id AS user_id,
          u.username AS username,
          COUNT(t.id) AS completed_tasks
        FROM users u
        LEFT JOIN tasks t 
          ON t.assignee_id = u.id
         AND t.project_id = :project_id
         AND t.status = 'done'
        GROUP BY u.id, u.username
      )

      SELECT
        user_id,
        username,
        completed_tasks,
        RANK() OVER (ORDER BY completed_tasks DESC) AS rank
      FROM completed_tasks
      ORDER BY rank;
      `,
      {
        replacements: { project_id },
        type: sequelize.QueryTypes.SELECT,
      },
    );

    res.json(rankings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch user rankings" });
  }
};

export default {
  findAllUsers,
  findById,
  findByEmail,
  createUser,
  updateUser,
  deleteUser,
  getUnassignedUsers,
  getHighPerformers,
  getUserRankings,
};
