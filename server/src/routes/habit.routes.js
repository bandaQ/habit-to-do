import { Router } from "express";
import { Habit, HabitLog } from "../models/index.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();

router.use(authRequired);

function todayDateOnly() {
  return new Date().toISOString().slice(0, 10);
}

router.get("/", async (req, res) => {
  const date = todayDateOnly();

  const habits = await Habit.findAll({
    where: { userId: req.user.id },
    include: [
      {
        model: HabitLog,
        where: { date },
        required: false
      }
    ],
    order: [["createdAt", "DESC"]]
  });

  res.json(habits);
});

router.post("/", async (req, res) => {
  const { name, frequency, targetCount } = req.body;

  if (!name) {
    return res.status(400).json({ message: "Habit name is required" });
  }

  const habit = await Habit.create({
    userId: req.user.id,
    name,
    frequency,
    targetCount
  });

  res.status(201).json(habit);
});

router.put("/:id", async (req, res) => {
  const habit = await Habit.findOne({
    where: { id: req.params.id, userId: req.user.id }
  });

  if (!habit) {
    return res.status(404).json({ message: "Habit not found" });
  }

  await habit.update(req.body);
  res.json(habit);
});

router.put("/:id/logs/:date", async (req, res) => {
  const habit = await Habit.findOne({
    where: { id: req.params.id, userId: req.user.id }
  });

  if (!habit) {
    return res.status(404).json({ message: "Habit not found" });
  }

  const [log] = await HabitLog.findOrCreate({
    where: { habitId: habit.id, date: req.params.date },
    defaults: {
      habitId: habit.id,
      date: req.params.date,
      completed: false
    }
  });

  await log.update({ note: req.body.note || null });
  res.json(log);
});

router.delete("/:id", async (req, res) => {
  const deleted = await Habit.destroy({
    where: { id: req.params.id, userId: req.user.id }
  });

  if (!deleted) {
    return res.status(404).json({ message: "Habit not found" });
  }

  res.json({ message: "Habit deleted" });
});

router.post("/:id/toggle-today", async (req, res) => {
  const habit = await Habit.findOne({
    where: { id: req.params.id, userId: req.user.id }
  });

  if (!habit) {
    return res.status(404).json({ message: "Habit not found" });
  }

  const date = todayDateOnly();

  let log = await HabitLog.findOne({
    where: { habitId: habit.id, date }
  });

  if (!log) {
    log = await HabitLog.create({
      habitId: habit.id,
      date,
      completed: true
    });
  } else {
    await log.update({ completed: !log.completed });
  }

  res.json(log);
});

export default router;
