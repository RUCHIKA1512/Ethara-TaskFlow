const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { sequelize, connectDB } = require('./config/db');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const bcrypt = require('bcryptjs');

// ─── Config ──────────────────────────────────────────────────────────────────
const PROJECTS_CSV = path.join(__dirname, "projects.csv");
const TASKS_CSV = path.join(__dirname, "tasks.csv");

// ─── CSV Parser (User's Logic) ────────────────────────────────────────────────
async function parseCSV(filePath) {
  const rows = [];
  const rl = readline.createInterface({
    input: fs.createReadStream(filePath),
    crlfDelay: Infinity,
  });
  let headers = null;
  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const fields = splitCSVLine(trimmed);
    if (!headers) {
      headers = fields.map((h) => h.trim());
    } else {
      const row = {};
      headers.forEach((h, i) => {
        row[h] = (fields[i] ?? "").trim();
      });
      rows.push(row);
    }
  }
  return rows;
}

function splitCSVLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

// ─── Seed Logic ───────────────────────────────────────────────────────────────
async function seedData() {
  try {
    await connectDB();
    await sequelize.sync({ force: true });
    console.log('🌱 Database cleared and ready for CSV seeding.');

    // 1. Create Ruchika User
    const user = await User.create({
      name: 'Ruchika',
      email: 'ruchika@taskflow.com',
      password: 'password123',
      role: 'Admin'
    });
    console.log('✅ User Ruchika created.');

    // 2. Parse CSVs
    const projectRows = await parseCSV(PROJECTS_CSV);
    const taskRows = await parseCSV(TASKS_CSV);
    console.log(`📄 Parsed ${projectRows.length} projects and ${taskRows.length} tasks.`);

    // 3. Seed Projects
    const projectMap = {}; // original id -> database id
    for (const row of projectRows) {
      const project = await Project.create({
        title: row.name,
        description: row.description,
        createdBy: user.id,
        createdAt: row.createdAt ? new Date(row.createdAt) : new Date()
      });
      projectMap[row.id] = project.id;
    }
    console.log(`📦 Seeded ${projectRows.length} projects.`);

    // 4. Seed Tasks
    for (const row of taskRows) {
      const projectId = projectMap[row.projectId];
      if (!projectId) {
        console.warn(`⚠️ Skipping task ${row.id}: Project ${row.projectId} not found.`);
        continue;
      }
      
      // Map statuses
      let status = 'Pending';
      if (row.status === 'done') status = 'Completed';
      if (row.status === 'in-progress') status = 'In Progress';

      // Map priorities
      let priority = 'Medium';
      if (row.priority === 'high') priority = 'High';
      if (row.priority === 'low') priority = 'Low';

      await Task.create({
        title: row.title,
        description: row.description,
        status: status,
        priority: priority,
        assignedTo: user.id,
        projectId: projectId,
        createdAt: row.dueDate ? new Date(row.dueDate) : new Date()
      });
    }
    console.log(`📦 Seeded ${taskRows.length} tasks.`);

    console.log('\n✅ Seeding complete from CSV files!');
    process.exit();
  } catch (err) {
    console.error('\n❌ Fatal error:', err.message);
    process.exit(1);
  }
}

seedData();
