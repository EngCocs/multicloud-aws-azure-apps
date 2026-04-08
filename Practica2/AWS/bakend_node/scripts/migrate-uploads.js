const fs = require('fs');
const path = require('path');

const sourceRoot = path.join(__dirname, '..', 'uploads');
const targetRoot = path.join(__dirname, '..', '..', 'uploads');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function moveDirectoryContents(sourceDir, targetDir) {
  if (!fs.existsSync(sourceDir)) {
    return { moved: 0, skipped: 0 };
  }

  ensureDir(targetDir);

  let moved = 0;
  let skipped = 0;

  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const sourcePath = path.join(sourceDir, entry.name);
    const targetPath = path.join(targetDir, entry.name);

    if (entry.isDirectory()) {
      const result = moveDirectoryContents(sourcePath, targetPath);
      moved += result.moved;
      skipped += result.skipped;
      continue;
    }

    if (fs.existsSync(targetPath)) {
      skipped += 1;
      console.log(`SKIP (ya existe): ${targetPath}`);
      continue;
    }

    fs.renameSync(sourcePath, targetPath);
    moved += 1;
    console.log(`MOVED: ${sourcePath} -> ${targetPath}`);
  }

  return { moved, skipped };
}

function removeEmptyDirectories(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return;
  }

  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      removeEmptyDirectories(path.join(dirPath, entry.name));
    }
  }

  const remaining = fs.readdirSync(dirPath);
  if (remaining.length === 0) {
    fs.rmdirSync(dirPath);
  }
}

function main() {
  console.log('Iniciando migración de uploads...');
  console.log(`Origen: ${sourceRoot}`);
  console.log(`Destino: ${targetRoot}`);

  ensureDir(targetRoot);

  const { moved, skipped } = moveDirectoryContents(sourceRoot, targetRoot);

  if (fs.existsSync(sourceRoot)) {
    removeEmptyDirectories(sourceRoot);
  }

  console.log('Migración finalizada.');
  console.log(`Archivos movidos: ${moved}`);
  console.log(`Archivos omitidos: ${skipped}`);
}

main();
