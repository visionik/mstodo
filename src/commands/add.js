import chalk from 'chalk';
import { createTask, getDefaultListId, getListByName, getLists } from '../api.js';

function parseDate(dateStr) {
  if (!dateStr) return null;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Handle relative dates
  const lower = dateStr.toLowerCase();
  if (lower === 'today') {
    return today.toISOString().split('T')[0] + 'T00:00:00';
  }
  if (lower === 'tomorrow') {
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0] + 'T00:00:00';
  }
  if (lower === 'next week') {
    today.setDate(today.getDate() + 7);
    return today.toISOString().split('T')[0] + 'T00:00:00';
  }
  
  // Handle day names
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayIndex = days.indexOf(lower);
  if (dayIndex !== -1) {
    const currentDay = today.getDay();
    let daysUntil = dayIndex - currentDay;
    if (daysUntil <= 0) daysUntil += 7;
    today.setDate(today.getDate() + daysUntil);
    return today.toISOString().split('T')[0] + 'T00:00:00';
  }
  
  // Handle +N days format
  const plusDays = lower.match(/^\+(\d+)(?:d|days?)?$/);
  if (plusDays) {
    today.setDate(today.getDate() + parseInt(plusDays[1]));
    return today.toISOString().split('T')[0] + 'T00:00:00';
  }
  
  // Try to parse as date
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0] + 'T00:00:00';
  }
  
  throw new Error(`Could not parse date: ${dateStr}`);
}

export async function addTask(title, options) {
  try {
    let listId = options.list;
    let listName = 'Tasks';
    
    if (!listId) {
      listId = await getDefaultListId();
      const lists = await getLists();
      const defaultList = lists.find(l => l.id === listId);
      if (defaultList) listName = defaultList.displayName;
    } else if (!listId.includes('-')) {
      // Might be a name
      const list = await getListByName(listId);
      if (list) {
        listName = list.displayName;
        listId = list.id;
      } else {
        console.error(chalk.red(`List not found: ${listId}`));
        process.exit(1);
      }
    }
    
    const taskData = {
      title: title
    };
    
    if (options.due) {
      taskData.dueDateTime = parseDate(options.due);
    }
    
    if (options.note) {
      taskData.body = options.note;
    }
    
    if (options.important) {
      taskData.importance = 'high';
    }
    
    const task = await createTask(listId, taskData);
    
    if (options.json) {
      console.log(JSON.stringify(task, null, 2));
      return;
    }
    
    console.log(chalk.green('✓ Task created'));
    console.log(`  Title: ${chalk.cyan(task.title)}`);
    console.log(`  List: ${chalk.dim(listName)}`);
    if (task.dueDateTime) {
      console.log(`  Due: ${chalk.dim(task.dueDateTime.dateTime.split('T')[0])}`);
    }
    console.log(`  ID: ${chalk.dim(task.id)}`);
    
  } catch (error) {
    console.error(chalk.red('Error:'), error.message);
    process.exit(1);
  }
}
