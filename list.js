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

function getStatusIcon(status) {
  switch (status) {
    case 'done': return '✓';
    case 'in-progress': return '→';
    default: return '○';
  }
}

function getStatusDisplay(status) {
  switch (status) {
    case 'done': return '\x1b[32m✓ done\x1b[0m';
    case 'in-progress': return '\x1b[33m→ in-progress\x1b[0m';
    default: return '\x1b[90m○ pending\x1b[0m';
  }
}

function getPriorityDisplay(priority) {
  switch (priority) {
    case 'high': return '\x1b[31mhigh\x1b[0m';
    case 'low': return '\x1b[90mlow\x1b[0m';
    default: return 'medium';
  }
}

function drawBox(lines, width) {
  const top = '╭' + '─'.repeat(width - 2) + '╮';
  const bottom = '╰' + '─'.repeat(width - 2) + '╯';
  const padded = lines.map(line => {
    const stripped = line.replace(/\x1b\[[0-9;]*m/g, '');
    const padding = width - 4 - stripped.length;
    return '│  ' + line + ' '.repeat(Math.max(0, padding)) + '  │';
  });
  return [top, ...padded, bottom].join('\n');
}

function createProgressBar(done, total, width = 20) {
  if (total === 0) return '░'.repeat(width) + ' 0%';
  const percent = Math.round((done / total) * 100);
  const filled = Math.round((done / total) * width);
  const empty = width - filled;
  return '█'.repeat(filled) + '░'.repeat(empty) + ` ${percent}% ${done}/${total}`;
}

function main() {
  const data = loadTasks();
  const tasks = data.tasks;

  if (tasks.length === 0) {
    console.log('\n  No tasks yet. Add one with:');
    console.log('  ~/.factory/skills/tasks/add.js "Your task"\n');
    return;
  }

  // Count stats
  const done = tasks.filter(t => t.status === 'done').length;
  const inProgress = tasks.filter(t => t.status === 'in-progress').length;
  const pending = tasks.filter(t => t.status === 'pending').length;
  const total = tasks.length;

  const highPriority = tasks.filter(t => t.priority === 'high' && t.status !== 'done').length;

  // Dashboard
  const dashLines = [
    '\x1b[1mTasks Dashboard\x1b[0m',
    `Progress: ${createProgressBar(done, total)}`,
    `Done: \x1b[32m${done}\x1b[0m  In Progress: \x1b[33m${inProgress}\x1b[0m  Pending: \x1b[90m${pending}\x1b[0m`
  ];

  if (highPriority > 0) {
    dashLines.push(`\x1b[31m⚡ ${highPriority} high priority task${highPriority > 1 ? 's' : ''} remaining\x1b[0m`);
  }

  console.log('\n' + drawBox(dashLines, 50));

  // Task table
  console.log('\n  ID   Status          Priority   Title');
  console.log('  ' + '─'.repeat(55));

  // Sort: in-progress first, then by priority, then by id
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const statusOrder = { 'in-progress': 0, 'pending': 1, 'done': 2 };

  const sorted = [...tasks].sort((a, b) => {
    if (statusOrder[a.status] !== statusOrder[b.status]) {
      return statusOrder[a.status] - statusOrder[b.status];
    }
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return a.id - b.id;
  });

  for (const task of sorted) {
    const id = String(task.id).padEnd(4);
    const status = getStatusDisplay(task.status).padEnd(24); // extra for color codes
    const priority = getPriorityDisplay(task.priority).padEnd(18); // extra for color codes
    const title = task.title.length > 30 ? task.title.substring(0, 27) + '...' : task.title;
    const planIcon = task.plan ? ' 📋' : '';
    console.log(`  ${id} ${status} ${priority} ${title}${planIcon}`);
  }

  console.log('');
}

main();
