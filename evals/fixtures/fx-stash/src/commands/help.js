export function help(commands, io) {
  const width = Math.max(...Object.values(commands).map((command) => command.usage.length));
  io.out('usage: stash <command>\n\n');
  for (const command of Object.values(commands)) io.out(`  ${command.usage.padEnd(width)}  ${command.summary}\n`);
  return 0;
}
