import { Router } from "express";
import { Op } from "sequelize";
import { Habit, HabitLog } from "../models/index.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();

router.use(authRequired);

router.get("/", async (req, res) => {
  const today = new Date();
  const defaultTo = today.toISOString().slice(0, 10);

  const fromDate = new Date();
  fromDate.setDate(today.getDate() - 29);
  const defaultFrom = fromDate.toISOString().slice(0, 10);

  const from = req.query.from || defaultFrom;
  const to = req.query.to || defaultTo;

  const habits = await Habit.findAll({
    where: { userId: req.user.id },
    include: [
      {
        model: HabitLog,
        where: {
          date: { [Op.between]: [from, to] }
        },
        required: false
      }
    ],
    order: [["createdAt", "ASC"]]
  });

  res.json({ from, to, habits });
});

export default router;
