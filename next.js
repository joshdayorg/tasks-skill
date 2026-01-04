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

function main() {
  const data = loadTasks();
  const tasks = data.tasks;

  // Find in-progress task first
  const inProgress = tasks.find(t => t.status === 'in-progress');
  if (inProgress) {
    const lines = [
      '\x1b[1m→ Currently In Progress\x1b[0m',
      '',
      `#${inProgress.id}: ${inProgress.title}`,
      `Priority: ${inProgress.priority}`
    ];
    console.log('\n' + drawBox(lines, 50));
    console.log('\n  Finish this task:');
    console.log(`  ~/.factory/skills/tasks/done.js ${inProgress.id}\n`);
    return;
  }

  // Find next pending task by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const pending = tasks
    .filter(t => t.status === 'pending')
    .sort((a, b) => {
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return a.id - b.id;
    });

  if (pending.length === 0) {
    const allDone = tasks.length > 0 && tasks.every(t => t.status === 'done');
    if (allDone) {
      console.log('\n  🎉 All tasks complete!\n');
    } else {
      console.log('\n  No pending tasks. Add one with:');
      console.log('  ~/.factory/skills/tasks/add.js "Your task"\n');
    }
    return;
  }

  const next = pending[0];
  const priorityIcon = next.priority === 'high' ? '🔴' : next.priority === 'low' ? '⚪' : '🟡';
  
  const lines = [
    '\x1b[1m⚡ Next Task\x1b[0m',
    '',
    `#${next.id}: ${next.title}`,
    `Priority: ${priorityIcon} ${next.priority}`,
    `${pending.length} task${pending.length > 1 ? 's' : ''} remaining`
  ];
  
  console.log('\n' + drawBox(lines, 50));
  console.log('\n  Start working:');
  console.log(`  ~/.factory/skills/tasks/start.js ${next.id}\n`);
}

main();
