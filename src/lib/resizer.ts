import path from 'path';

type Options = {
  background?: string;
  format?: string;
  quality?: number;
  overwrite?: boolean;
};

export async function resizeMany(
  input: string,
  outputDir: string,
  sizes: number[],
  options: Options = {}
) {
  let sharp: any;
  try {
    const mod = await import('sharp');
    sharp = mod.default || mod;
  } catch (e) {
    throw new Error(
      '`sharp` is required for image processing. Install it (npm install sharp) and ensure native dependencies are available.'
    );
  }

  const results: string[] = [];
  for (const s of sizes) {
    const filename = `${s}.${options.format || 'png'}`;
    const outPath = path.join(outputDir, filename);
    const img = sharp(input).resize(s, s, {
      fit: 'contain',
      background: options.background === 'transparent' ? { alpha: 0 } : options.background,
    });
    if ((options.format || 'png') === 'png') {
      await img.png({ quality: options.quality || 80 }).toFile(outPath);
    } else if ((options.format || 'png') === 'jpg' || (options.format || 'png') === 'jpeg') {
      await img.jpeg({ quality: options.quality || 80 }).toFile(outPath);
    } else if ((options.format || 'png') === 'webp') {
      await img.webp({ quality: options.quality || 80 }).toFile(outPath);
    } else {
      await img.toFile(outPath);
    }
    results.push(outPath);
  }

  return results;
}
