import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const Habit = sequelize.define("Habit", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  frequency: {
    type: DataTypes.ENUM("daily", "weekly"),
    defaultValue: "daily"
  },
  targetCount: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
});
