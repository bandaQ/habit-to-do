import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const HabitLog = sequelize.define("HabitLog", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  completed: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  note: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});
