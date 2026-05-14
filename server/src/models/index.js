import { sequelize } from "../config/database.js";
import { User } from "./User.js";
import { Task } from "./Task.js";
import { Habit } from "./Habit.js";
import { HabitLog } from "./HabitLog.js";

User.hasMany(Task, { foreignKey: "userId", onDelete: "CASCADE" });
Task.belongsTo(User, { foreignKey: "userId" });

User.hasMany(Habit, { foreignKey: "userId", onDelete: "CASCADE" });
Habit.belongsTo(User, { foreignKey: "userId" });

Habit.hasMany(HabitLog, { foreignKey: "habitId", onDelete: "CASCADE" });
HabitLog.belongsTo(Habit, { foreignKey: "habitId" });

export { sequelize, User, Task, Habit, HabitLog };
