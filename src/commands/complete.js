import chalk from 'chalk';
import { completeTask, getDefaultListId, getListByName, getTasks } from '../api.js';

async function findTaskByPartialId(listId, partialId) {
  const tasks = await getTasks(listId, {});
  
  // Try exact match first
  let task = tasks.find(t => t.id === partialId);
  if (task) return task;
  
  // Try partial match (start of ID)
  const matches = tasks.filter(t => t.id.startsWith(partialId));
  if (matches.length === 1) return matches[0];
  if (matches.length > 1) {
    throw new Error(`Ambiguous task ID: ${partialId} (${matches.length} matches)`);
  }
  
  return null;
}

export async function markComplete(taskId, options) {
  try {
    let listId = options.list;
    
    if (!listId) {
      listId = await getDefaultListId();
    } else if (!listId.includes('-')) {
      const list = await getListByName(listId);
      if (list) {
        listId = list.id;
      } else {
        console.error(chalk.red(`List not found: ${listId}`));
        process.exit(1);
      }
    }
    
    // Support partial task IDs
    let actualTaskId = taskId;
    if (taskId.length < 20) {
      const task = await findTaskByPartialId(listId, taskId);
      if (!task) {
        console.error(chalk.red(`Task not found: ${taskId}`));
        process.exit(1);
      }
      actualTaskId = task.id;
    }
    
    const task = await completeTask(listId, actualTaskId);
    
    if (options.json) {
      console.log(JSON.stringify(task, null, 2));
      return;
    }
    
    console.log(chalk.green('✓ Task completed'));
    console.log(`  ${chalk.strikethrough(task.title)}`);
    
  } catch (error) {
    console.error(chalk.red('Error:'), error.message);
    process.exit(1);
  }
}
