const Task = require('../models/Task');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.findAll({ where: { assignedTo: req.user.id } });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, projectId, priority } = req.body;
    if (!title || !description || !projectId) {
      res.status(400);
      throw new Error('Please add all required fields');
    }

    const task = await Task.create({
      title,
      description,
      projectId,
      priority,
      assignedTo: req.user.id
    });
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status and priority
// @route   PATCH /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    await task.update(req.body);
    res.json(task);
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, createTask, updateTask };
