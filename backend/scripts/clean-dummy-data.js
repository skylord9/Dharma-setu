import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import SqliteDriver from '../db/sqliteDriver.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, '../data/dharmasetu.db');
const dataDir = path.join(__dirname, '../data');

async function cleanDummyData() {
    console.log('🧹 Dharma Setu — Purging dummy/demo data from database...');
    const driver = new SqliteDriver(dbPath);
    await driver.initPromise;

    const tablesToClean = [
        'satsang_messages',
        'chat_rooms',
        'posts',
        'users',
        'bookings',
        'bookmarks',
        'spiritual_growth',
        'activity_log'
    ];

    for (const table of tablesToClean) {
        const jsonPath = path.join(dataDir, `${table}.json`);
        if (fs.existsSync(jsonPath)) {
            const raw = fs.readFileSync(jsonPath, 'utf8');
            const data = JSON.parse(raw || '[]');
            await driver.write(table, data);
            console.log(`✅ Table "${table}": Reset to ${data.length} clean authentic record(s).`);
        } else {
            await driver.write(table, []);
            console.log(`✅ Table "${table}": Cleared all records.`);
        }
    }

    console.log('\n✨ Database is now completely free of dummy/demo data.');
}

cleanDummyData().catch(err => {
    console.error('❌ Error cleaning dummy data:', err);
    process.exit(1);
});
