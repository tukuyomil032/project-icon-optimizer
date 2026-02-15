import { Command } from 'commander';
import path from 'path';
import { ensureDir } from '../lib/io.js';
import { loadConfig } from '../lib/config.js';
import { PRESETS } from '../lib/presets.js';
import { resizeMany } from '../lib/resizer.js';

export function registerGenerate(program: Command) {
  program
    .command('generate')
    .description('Generate icon sets from a single image')
    .requiredOption('-i, --input <path>', 'Input image path')
    .option('-o, --output <dir>', 'Output directory', './output')
    .option('-p, --preset <name>', 'Preset name (web|tauri|chrome|custom)')
    .option('--sizes <list>', 'Comma separated sizes for custom preset, e.g. 128,64,32')
    .option('--background <hex|transparent>', 'Background color or transparent', 'transparent')
    .option('--format <fmt>', 'Output format (png|jpg|webp)', 'png')
    .option('--config <path>', 'Config file (JSON or YAML)')
    .option('--force', 'Overwrite existing files')
    .action(async (opts: any) => {
      try {
        const cfg = opts.config ? await loadConfig(opts.config) : {};
        const input = opts.input || cfg.input;
        const output = opts.output || cfg.output || './output';
        const preset = opts.preset || cfg.preset;
        let sizes: number[] = [];

        if (preset && PRESETS[preset]) {
          sizes = PRESETS[preset];
        } else if (opts.sizes) {
          sizes = opts.sizes
            .split(',')
            .map((s: string) => parseInt(s, 10))
            .filter(Boolean);
        } else if (cfg.sizes) {
          sizes = cfg.sizes;
        } else {
          throw new Error('No preset or sizes specified');
        }

        await ensureDir(output);
        const results = await resizeMany(input, output, sizes, {
          background: opts.background || cfg.background,
          format: opts.format || cfg.format,
          quality: cfg.quality || 80,
          overwrite: !!opts.force || !!cfg.overwrite,
        });

        console.log('Generated files:');
        results.forEach((r: string) => console.log(' -', path.relative(process.cwd(), r)));
      } catch (err: any) {
        console.error('Error:', err.message || err);
        process.exitCode = 1;
      }
    });
}
