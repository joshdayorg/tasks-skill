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
    console.error('Usage: add.js "Task title" [--priority=high|medium|low] [--plan="Your plan"]');
    process.exit(1);
  }

  // Parse args
  let title = '';
  let priority = 'medium';
  let plan = '';

  for (const arg of args) {
    if (arg.startsWith('--priority=')) {
      priority = arg.split('=')[1];
      if (!['high', 'medium', 'low'].includes(priority)) {
        console.error('Priority must be high, medium, or low');
        process.exit(1);
      }
    } else if (arg.startsWith('--plan=')) {
      plan = arg.split('=').slice(1).join('=');
    } else if (!arg.startsWith('--')) {
      title = arg;
    }
  }

  if (!title) {
    console.error('Task title is required');
    process.exit(1);
  }

  const data = loadTasks();
  const newTask = {
    id: data.nextId,
    title: title,
    status: 'pending',
    priority: priority,
    created: new Date().toISOString()
  };
  if (plan) {
    newTask.plan = plan;
  }

  data.tasks.push(newTask);
  data.nextId++;
  saveTasks(data);

  const priorityIcon = priority === 'high' ? '🔴' : priority === 'low' ? '⚪' : '🟡';
  console.log(`✓ Added task #${newTask.id}: "${title}" ${priorityIcon} ${priority}`);
}

main();
