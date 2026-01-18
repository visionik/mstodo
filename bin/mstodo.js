#!/usr/bin/env node

import { program } from 'commander';
import { login, logout, status } from '../src/commands/auth.js';
import { listLists } from '../src/commands/lists.js';
import { listTasks } from '../src/commands/tasks.js';
import { addTask } from '../src/commands/add.js';
import { markComplete } from '../src/commands/complete.js';
import { removeTask } from '../src/commands/delete.js';

program
  .name('mstodo')
  .description('Microsoft To-Do CLI - Manage your tasks from the command line')
  .version('1.0.0');

// Auth commands
const auth = program
  .command('auth')
  .description('Manage authentication');

auth
  .command('login')
  .description('Start device code authentication flow')
  .option('--client-id <id>', 'Azure AD application client ID')
  .option('--no-browser', 'Do not open browser automatically')
  .action(login);

auth
  .command('logout')
  .description('Clear stored authentication tokens')
  .option('--json', 'Output as JSON')
  .action(logout);

auth
  .command('status')
  .description('Show current authentication status')
  .option('--json', 'Output as JSON')
  .action(status);

// Lists command
program
  .command('lists')
  .description('List all task lists')
  .option('--json', 'Output as JSON')
  .action(listLists);

// Tasks command
program
  .command('tasks [listId]')
  .description('List tasks in a list (default: Tasks)')
  .option('--all', 'Include completed tasks')
  .option('-v, --verbose', 'Show task IDs and notes')
  .option('--json', 'Output as JSON')
  .action(listTasks);

// Add task command
program
  .command('add <title>')
  .description('Add a new task')
  .option('-l, --list <listId>', 'List ID or name (default: Tasks)')
  .option('-d, --due <date>', 'Due date (today, tomorrow, monday, +3d, 2024-01-15)')
  .option('-n, --note <body>', 'Add a note to the task')
  .option('-i, --important', 'Mark as important')
  .option('--json', 'Output as JSON')
  .action(addTask);

// Complete task command
program
  .command('complete <taskId>')
  .alias('done')
  .description('Mark a task as complete')
  .option('-l, --list <listId>', 'List ID or name (default: Tasks)')
  .option('--json', 'Output as JSON')
  .action(markComplete);

// Delete task command
program
  .command('delete <taskId>')
  .alias('rm')
  .description('Delete a task')
  .option('-l, --list <listId>', 'List ID or name (default: Tasks)')
  .option('--json', 'Output as JSON')
  .action(removeTask);

program.parse();
