import chalk from 'chalk';
import { getLists } from '../api.js';

export async function listLists(options) {
  try {
    const lists = await getLists();
    
    if (options.json) {
      console.log(JSON.stringify(lists, null, 2));
      return;
    }
    
    if (lists.length === 0) {
      console.log(chalk.yellow('No task lists found'));
      return;
    }
    
    console.log(chalk.bold('Task Lists'));
    console.log('');
    
    for (const list of lists) {
      const isDefault = list.wellknownListName === 'defaultList';
      const marker = isDefault ? chalk.green(' (default)') : '';
      
      console.log(`  ${chalk.cyan(list.displayName)}${marker}`);
      console.log(`    ID: ${chalk.dim(list.id)}`);
    }
    
    console.log('');
    console.log(chalk.dim(`Total: ${lists.length} list(s)`));
    
  } catch (error) {
    console.error(chalk.red('Error:'), error.message);
    process.exit(1);
  }
}
