import db from '../db.js';

export const defaultLaunchSettings = Object.freeze({
    seva: 'live', gurukul: 'live', mart: 'live', satsang: 'live', other: 'hidden',
});

const postgres = typeof db.query === 'function';
async function query(sql, params = []) {
    if (postgres) return (await db.query(sql, params)).rows;
    await db.initPromise;
    return /^SELECT/.test(sql) ? db._allQuery(sql, params) : db._runQuery(sql, params);
}

let initialization;
function ensureTable() {
    initialization ??= query(`CREATE TABLE IF NOT EXISTS launch_settings (
        section TEXT PRIMARY KEY,
        status TEXT NOT NULL CHECK (status IN ('hidden', 'visible', 'live'))
    )`).catch(error => {
        initialization = undefined;
        throw error;
    });
    return initialization;
}

export async function getLaunchSettings() {
    await ensureTable();
    const rows = await query('SELECT section, status FROM launch_settings');
    const settings = { ...defaultLaunchSettings };
    for (const { section, status } of rows) {
        if (Object.hasOwn(settings, section)) settings[section] = status;
    }
    return settings;
}

export async function setLaunchStatus(section, status) {
    await ensureTable();
    const values = postgres ? '$1, $2' : '?, ?';
    await query(`INSERT INTO launch_settings (section, status) VALUES (${values})
        ON CONFLICT (section) DO UPDATE SET status = excluded.status`, [section, status]);
    return getLaunchSettings();
}

export function requireLiveSection(sectionForRequest) {
    return async (req, res, next) => {
        const settings = await getLaunchSettings();
        if (settings[sectionForRequest(req)] !== 'live') {
            return res.status(409).json({ success: false, error: 'New bookings or orders are paused for this section.' });
        }
        next();
    };
}
