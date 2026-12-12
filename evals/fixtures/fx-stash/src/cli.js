import { help } from './commands/help.js';
import { ls } from './commands/ls.js';
import { open } from './commands/open.js';

export const commands = {
  ls: { usage: 'ls', summary: 'list the files in the current folder', run: ls },
  open: { usage: 'open <file>', summary: 'show a file, rendered for its type', run: open },
  help: { usage: 'help', summary: 'list the commands', run: (_args, io) => help(commands, io) },
};

// Runs one command. io.root is the folder to work in; io.out receives the output.
// Returns the process exit code.
export function run(argv, io) {
  const [name = 'help', ...args] = argv;
  const command = commands[name];
  if (!command) {
    io.out(`stash: unknown command '${name}'\n`);
    help(commands, io);
    return 1;
  }
  return command.run(args, io);
}
