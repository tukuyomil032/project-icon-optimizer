#!/usr/bin/env node
import { Command } from 'commander';
import { registerGenerate } from './commands/generate.js';

const program = new Command();
program
  .name('project-icon-optimizer')
  .version('0.0.0')
  .description(
    'Resize a single logo image to various sizes to accommodate diverse projects. This includes web applications using JavaScript and TypeScript, desktop applications (using tools like Tauri), and Chrome extensions.'
  );

registerGenerate(program);

program.parse(process.argv);
