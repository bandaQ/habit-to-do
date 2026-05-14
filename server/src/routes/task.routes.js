import { Router } from "express";
import { Task } from "../models/index.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();

router.use(authRequired);

router.get("/", async (req, res) => {
  const tasks = await Task.findAll({
    where: { userId: req.user.id },
    order: [["createdAt", "DESC"]]
  });

  res.json(tasks);
});

router.post("/", async (req, res) => {
  const { title, description, priority, dueDate } = req.body;

  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }

  const task = await Task.create({
    userId: req.user.id,
    title,
    description,
    priority,
    dueDate
  });

  res.status(201).json(task);
});

router.put("/:id", async (req, res) => {
  const task = await Task.findOne({
    where: { id: req.params.id, userId: req.user.id }
  });

  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  await task.update(req.body);
  res.json(task);
});

router.delete("/:id", async (req, res) => {
  const deleted = await Task.destroy({
    where: { id: req.params.id, userId: req.user.id }
  });

  if (!deleted) {
    return res.status(404).json({ message: "Task not found" });
  }

  res.json({ message: "Task deleted" });
});

export default router;
