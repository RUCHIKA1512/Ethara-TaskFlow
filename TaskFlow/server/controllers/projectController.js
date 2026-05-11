const Project = require('../models/Project');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.findAll({ where: { createdBy: req.user.id } });
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      res.status(400);
      throw new Error('Please add all fields');
    }

    const project = await Project.create({
      title,
      description,
      createdBy: req.user.id
    });
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

module.exports = { getProjects, createProject };
