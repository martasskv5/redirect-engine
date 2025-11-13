import { readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Parse a redirects.txt file of lines like:
 * /from -> https://to.example/path
 * # comments and blank lines are ignored
 *
 * Produces a JS module exporting an array of objects: [{ from, to }, ...]
 */
async function main() {
  const projectRoot = path.resolve(__dirname, '..');
  const srcFile = path.join(projectRoot, 'src', 'redirects.txt');
  const outFile = path.join(projectRoot, 'src', 'redirects.js');

  try {
    const txt = await readFile(srcFile, 'utf8');
    const lines = txt.split(/\r?\n/);
    const redirects = [];

    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;

      // Expect format: <from> -> <to>
      const parts = line.split('->');
      if (parts.length < 2) continue;
      const from = parts[0].trim();
      const to = parts.slice(1).join('->').trim();
      if (!from || !to) continue;
      redirects.push({ from, to });
    }

    const content = `// Generated from redirects.txt - do not edit by hand\nexport default ${JSON.stringify(redirects, null, 2)};\n`;

    // If the file already exists and content is identical, skip writing
    let existing = null;
    try {
      existing = await readFile(outFile, 'utf8');
    } catch (e) {
      // ignore - file may not exist
    }

    if (existing === content) {
      console.log('No changes to redirects; skipping write');
    } else {
      await writeFile(outFile, content, 'utf8');
      console.log('Generated', outFile, 'with', redirects.length, 'redirect(s)');
    }
  } catch (err) {
    console.error('Failed to generate redirects module:', err);
    process.exitCode = 1;
  }
}

main();
