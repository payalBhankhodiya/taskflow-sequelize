import express from "express";
import projectController from "../controllers/projectController.js";

const router = express.Router();

// GET all projects
router.get("/", projectController.findAllProjects);

// GET by id
router.get("/:id", projectController.findById);

// Create project
router.post("/", projectController.createProject);

// Update project
router.put("/:id", projectController.updateProject);

// Delete project
router.delete("/:id", projectController.deleteProject);

// projects with task count
router.get(
  "/projects/count/tasks",
  projectController.getProjectsWithTaskCounts,
);

// Create a project with initial tasks and labels
router.get("/create/project/tasks", projectController.createProjectWithSetup);

// Archive a project
router.get("/archive/project/:project_id", projectController.archiveProject);

// View: project_summary
router.get("/view/summary/project", projectController.getProjectSummary);

// Get project hierarchy with stats
router.get("/report/project/:project_id", projectController.getProjectReport);

export default router;
