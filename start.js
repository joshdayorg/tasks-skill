#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const TASKS_FILE = path.join(__dirname, 'tasks.json');

function loadTasks() {
  if (!fs.existsSync(TASKS_FILE)) {
    return { tasks: [], nextId: 1 };
  }
  return JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
}

function saveTasks(data) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(data, null, 2));
}

function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.error('Usage: start.js <task_id>');
    process.exit(1);
  }

  const id = parseInt(args[0], 10);
  if (isNaN(id)) {
    console.error('Task ID must be a number');
    process.exit(1);
  }

  const data = loadTasks();
  const task = data.tasks.find(t => t.id === id);

  if (!task) {
    console.error(`Task #${id} not found`);
    process.exit(1);
  }

  if (task.status === 'done') {
    console.log(`Task #${id} is already done`);
    return;
  }

  if (task.status === 'in-progress') {
    console.log(`Task #${id} is already in progress`);
    return;
  }

  task.status = 'in-progress';
  task.started = new Date().toISOString();
  saveTasks(data);

  console.log(`→ Started task #${id}: "${task.title}"`);
}

main();
