import fs from 'fs/promises';
import path from 'path';

export async function loadConfig(filePath: string): Promise<any> {
  const resolved = path.resolve(filePath);
  const raw = await fs.readFile(resolved, 'utf8');
  if (filePath.endsWith('.yaml') || filePath.endsWith('.yml')) {
    try {
      const yaml = await import('yaml');
      return yaml.parse(raw);
    } catch (e) {
      throw new Error('Please install `yaml` to use YAML config files');
    }
  }
  return JSON.parse(raw);
}
