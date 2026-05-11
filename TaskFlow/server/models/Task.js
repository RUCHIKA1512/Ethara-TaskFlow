const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Task = sequelize.define('Task', {
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'Pending' },
  priority: { type: DataTypes.STRING, defaultValue: 'Medium' },
  assignedTo: { type: DataTypes.INTEGER },
  projectId: { type: DataTypes.INTEGER, allowNull: false }
});

module.exports = Task;
