import chalk from 'chalk';
import { getTasks, getDefaultListId, getListByName, getLists } from '../api.js';

function formatDate(dateTime) {
  if (!dateTime) return null;
  const date = new Date(dateTime.dateTime);
  return date.toLocaleDateString();
}

function formatTask(task) {
  const status = task.status === 'completed' 
    ? chalk.green('✓') 
    : chalk.dim('○');
  
  const title = task.status === 'completed'
    ? chalk.strikethrough.dim(task.title)
    : task.title;
  
  let dueStr = '';
  if (task.dueDateTime) {
    const dueDate = new Date(task.dueDateTime.dateTime);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (dueDate < today && task.status !== 'completed') {
      dueStr = chalk.red(` (overdue: ${formatDate(task.dueDateTime)})`);
    } else {
      dueStr = chalk.dim(` (due: ${formatDate(task.dueDateTime)})`);
    }
  }
  
  const importance = task.importance === 'high' 
    ? chalk.red(' !')
    : '';
  
  return `  ${status} ${title}${importance}${dueStr}`;
}

export async function listTasks(listIdOrName, options) {
  try {
    let listId = listIdOrName;
    let listName = 'Tasks';
    
    if (!listId) {
      // Use default list
      listId = await getDefaultListId();
      const lists = await getLists();
      const defaultList = lists.find(l => l.id === listId);
      if (defaultList) listName = defaultList.displayName;
    } else if (!listId.includes('-')) {
      // Might be a name, not an ID
      const list = await getListByName(listId);
      if (list) {
        listName = list.displayName;
        listId = list.id;
      }
    } else {
      // It's an ID, try to get the name
      const lists = await getLists();
      const list = lists.find(l => l.id === listId);
      if (list) listName = list.displayName;
    }
    
    const fetchOptions = {};
    if (!options.all) {
      fetchOptions.filter = "status ne 'completed'";
    }
    
    const tasks = await getTasks(listId, fetchOptions);
    
    if (options.json) {
      console.log(JSON.stringify(tasks, null, 2));
      return;
    }
    
    if (tasks.length === 0) {
      if (options.all) {
        console.log(chalk.yellow(`No tasks in "${listName}"`));
      } else {
        console.log(chalk.green(`✓ All tasks complete in "${listName}"!`));
      }
      return;
    }
    
    console.log(chalk.bold(`Tasks in "${listName}"`));
    console.log('');
    
    // Sort: incomplete first, then by due date
    tasks.sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === 'completed' ? 1 : -1;
      }
      if (a.dueDateTime && b.dueDateTime) {
        return new Date(a.dueDateTime.dateTime) - new Date(b.dueDateTime.dateTime);
      }
      if (a.dueDateTime) return -1;
      if (b.dueDateTime) return 1;
      return 0;
    });
    
    for (const task of tasks) {
      console.log(formatTask(task));
      if (options.verbose) {
        console.log(chalk.dim(`      ID: ${task.id}`));
        if (task.body?.content) {
          console.log(chalk.dim(`      Note: ${task.body.content.substring(0, 50)}...`));
        }
      }
    }
    
    console.log('');
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = tasks.length - completed;
    console.log(chalk.dim(`${pending} pending, ${completed} completed`));
    
  } catch (error) {
    console.error(chalk.red('Error:'), error.message);
    process.exit(1);
  }
}
