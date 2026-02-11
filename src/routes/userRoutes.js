import express from "express";
import userController from "../controllers/userController.js";

const router = express.Router();

// GET all users
router.get("/", userController.findAllUsers);

// GET by id
router.get("/:id", userController.findById);

// GET by email
router.get("/user/:email", userController.findByEmail);

// Create user
router.post("/", userController.createUser);

// Update user
router.put("/:id", userController.updateUser);

// Delete user
router.delete("/:id", userController.deleteUser);

// Get users who have no tasks assigned
router.get("/unassign/users/:project_id", userController.getUnassignedUsers);

// Get users who have completed more tasks than the average
router.get("/avg/tasks/users", userController.getHighPerformers);

// View: user_workload
router.get("/workload/user", userController.getUserWorkload);

// Rank users by task completion within each project
router.get("/ranking/user/:project_id", userController.getUserRankings)

export default router;
