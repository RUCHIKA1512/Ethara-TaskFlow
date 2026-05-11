const Project = require('../models/Project');
const Task = require('../models/Task');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
const getStats = async (req, res, next) => {
  try {
    const projectCount = await Project.count({ where: { createdBy: req.user.id } });
    const taskCount = await Task.count({ where: { assignedTo: req.user.id } });
    const pendingCount = await Task.count({ where: { assignedTo: req.user.id, status: 'Pending' } });
    const completedCount = await Task.count({ where: { assignedTo: req.user.id, status: 'Completed' } });

    res.json({
      totalProjects: projectCount,
      totalTasks: taskCount,
      pendingTasks: pendingCount,
      completedTasks: completedCount,
      productivity: taskCount > 0 ? Math.round((completedCount / taskCount) * 100) : 0
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats };
