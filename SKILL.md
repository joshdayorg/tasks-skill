---
name: tasks
description: Simple task manager for tracking work. Use when user wants to add, list, complete, track progress, or manage tasks and todos. No external dependencies.
---

# Task Manager

Lightweight task tracking with visual dashboard. Pure Node.js - no npm install required.

**IMPORTANT**: All scripts are located in `~/.factory/skills/tasks/` and must be called with full paths.

## List Tasks (Dashboard)

```bash
~/.factory/skills/tasks/list.js
```

Shows progress dashboard and all tasks in a table.

## Add Task

```bash
~/.factory/skills/tasks/add.js "Task title"
~/.factory/skills/tasks/add.js "Task title" --priority=high
~/.factory/skills/tasks/add.js "Task title" --priority=low
```

Add a new task. Priority defaults to `medium`.

## Start Task

```bash
~/.factory/skills/tasks/start.js 1
```

Mark a task as in-progress by ID.

## Complete Task

```bash
~/.factory/skills/tasks/done.js 1
```

Mark a task as done by ID.

## Remove Task

```bash
~/.factory/skills/tasks/remove.js 1
```

Delete a task by ID.

## Next Task

```bash
~/.factory/skills/tasks/next.js
```

Show the recommended next task to work on (highest priority pending task).

## Usage Notes

- Tasks are stored in `~/.factory/skills/tasks/tasks.json`
- Status can be: `pending`, `in-progress`, `done`
- Priority can be: `high`, `medium`, `low`
- IDs are auto-incremented and never reused
