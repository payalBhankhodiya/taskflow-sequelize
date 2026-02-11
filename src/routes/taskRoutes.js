import express from "express";
import taskController from "../controllers/taskController.js";

const router = express.Router();

// GET all tasks
router.get("/", taskController.findAllTasks);

// GET by id
router.get("/:id", taskController.findById);

//GET task by project_id
router.get("/project/:project_id", taskController.getTasksByProject);

//GET task by assignee_id
router.get("/assignee/:assignee_id", taskController.getTasksByAssignee);

// Create task
router.post("/", taskController.createTask);

// Update task
router.put("/:id", taskController.updateTask);

// Delete task
router.delete("/:id", taskController.deleteTask);

// add Label
router.post("/add/task/:task_id/label/:label_id", taskController.addLabel);

// remove Label
router.delete(
  "/remove/task/:task_id/label/:label_id",
  taskController.removeLabel,
);

// get Tasks by label
router.get("/task/:label_id/label", taskController.getTasksByLabel);

// get count of tasks per status
router.get(
  "/count/task/status/:project_id",
  taskController.getProjectTaskStats,
);

// get task assigned to each user
router.get(
  "/task/assign/user/:project_id",
  taskController.getProjectMemberStats,
);

// search task
router.get("/search/tasks", taskController.searchTasks);

// Get the most recently created task for each project
router.get("/latest/tasks/projects", taskController.getLatestTaskPerProject);

// Transfer task
router.get(
  "/transfer/task/:project_id/:fromUserId/:toUserId",
  taskController.transferTasks,
);

// Bulk insert
router.get("/bulk/create/task/:project_id", taskController.bulkCreateTasks);

// Get tasks with running total of completed tasks over time
router.get("/completion/task/:project_id", taskController.getCompletionTrend);

// View: overdue_tasks
router.get("/view/overdue/task", taskController.getOverdueTasks);

// Get each task with the next and previous task by due date
router.get("/sequence/task/:project_id", taskController.getTaskSequence);

// Store and retrieve metadata
router.get("/update/task/metadata/:id", taskController.updateTaskMetadata);
router.get("/metadata/field/task/:project_id", taskController.getTasksWithMetadataField);

// Query tasks by metadata content
router.get("/metadata/byTag/task/:project_id", taskController.getTasksByTag);

export default router;
