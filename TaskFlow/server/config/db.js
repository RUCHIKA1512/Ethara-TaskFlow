const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../database.sqlite'),
  logging: false
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync(); // This creates the tables if they don't exist
    console.log('SQLite Database Connected & Synced.');
  } catch (error) {
    console.error('Unable to connect to the SQLite database:', error);
  }
};

module.exports = { sequelize, connectDB };
