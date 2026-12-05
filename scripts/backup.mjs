import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const backupDir = '/root/backups/travel-app';
const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 16);
fs.mkdirSync(backupDir, { recursive: true });

const dbPath = '/root/travel-app/data/travel.db';
const backupDbPath = path.join(backupDir, `travel-${dateStr}.db`);

if (fs.existsSync(dbPath)) {
  const db = new DatabaseSync(dbPath);
  db.exec(`VACUUM INTO '${backupDbPath}'`);
  execSync(`gzip "${backupDbPath}"`);
  console.log(`Database backed up to ${backupDbPath}.gz`);
}

const storagePath = '/root/travel-app/storage/private';
if (fs.existsSync(storagePath)) {
  const backupTarPath = path.join(backupDir, `private-docs-${dateStr}.tar.gz`);
  execSync(`tar -czf "${backupTarPath}" -C /root/travel-app/storage private`);
  console.log(`Private docs backed up to ${backupTarPath}`);
}

const files = fs.readdirSync(backupDir);
const now = Date.now();
for (const file of files) {
  const filePath = path.join(backupDir, file);
  const stats = fs.statSync(filePath);
  if (now - stats.mtimeMs > 14 * 24 * 60 * 60 * 1000) {
    fs.unlinkSync(filePath);
    console.log(`Deleted old backup: ${file}`);
  }
}
console.log('Backup completed successfully.');
