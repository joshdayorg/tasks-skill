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
    console.error('Usage: plan.js <task-id> [new-plan]');
    console.error('       plan.js <task-id>           - View plan');
    console.error('       plan.js <task-id> "Plan"    - Set/update plan');
    console.error('       plan.js <task-id> --clear   - Clear plan');
    process.exit(1);
  }

  const taskId = parseInt(args[0], 10);
  if (isNaN(taskId)) {
    console.error('Invalid task ID');
    process.exit(1);
  }

  const data = loadTasks();
  const task = data.tasks.find(t => t.id === taskId);

  if (!task) {
    console.error(`Task #${taskId} not found`);
    process.exit(1);
  }

  // View mode
  if (args.length === 1) {
    console.log(`\n  Task #${task.id}: ${task.title}`);
    console.log('  ' + '─'.repeat(50));
    if (task.plan) {
      console.log(`  Plan:\n`);
      task.plan.split('\n').forEach(line => console.log(`    ${line}`));
    } else {
      console.log('  No plan set. Add one with:');
      console.log(`  ~/.factory/skills/tasks/plan.js ${taskId} "Your plan here"`);
    }
    console.log('');
    return;
  }

  // Clear mode
  if (args[1] === '--clear') {
    delete task.plan;
    saveTasks(data);
    console.log(`✓ Cleared plan for task #${taskId}`);
    return;
  }

  // Set/update mode
  const newPlan = args.slice(1).join(' ');
  task.plan = newPlan;
  saveTasks(data);
  console.log(`✓ Updated plan for task #${taskId}: "${task.title}"`);
}

main();
