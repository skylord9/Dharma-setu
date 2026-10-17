import fs from 'fs';
import path from 'path';
import sqlite3 from 'sqlite3';

// ── Complete Accurate Temple Image Map ──
const templeImages = {
  1:   'https://upload.wikimedia.org/wikipedia/commons/e/eb/Mahakaleshwar_Temple_Ujjain.jpg',
  2:   'https://upload.wikimedia.org/wikipedia/commons/4/4b/Somnath_temple_2024-1.jpg',
  3:   'https://upload.wikimedia.org/wikipedia/commons/9/98/Baidyanath_temple.jpg',
  4:   'https://upload.wikimedia.org/wikipedia/commons/2/29/Kashi_Vishwanath_Temple_Banaras.jpg',
  5:   'https://upload.wikimedia.org/wikipedia/commons/9/96/Omkareshwar.jpg',
  6:   '/assets/temples/bhimashankar.png',
  7:   'https://upload.wikimedia.org/wikipedia/commons/7/77/Srisailam_temple_view.jpg',
  8:   'https://upload.wikimedia.org/wikipedia/commons/3/36/Trimbakeshwar_Shiva_Temple%2C_Trimbak.jpg',
  9:   'https://upload.wikimedia.org/wikipedia/commons/a/ab/Nageshwar_Jyotirlinga_temple.jpg',
  10:  '/images/temples/kedarnath_himalayas.jpg',
  11:  'https://upload.wikimedia.org/wikipedia/commons/b/b3/Rameswaram_Temple.jpg',
  12:  'https://upload.wikimedia.org/wikipedia/commons/5/5a/Ghrishneshwar_temple_front_view.jpg',
  13:  '/assets/temples/badrinath.png',
  14:  '/assets/temples/akshardham.png',
  15:  'https://upload.wikimedia.org/wikipedia/commons/9/96/Dwarkadhish_Temple.jpg',
  19:  'https://upload.wikimedia.org/wikipedia/commons/c/c5/Harsiddhi_temple_Ujjain.jpg',
  105: 'https://upload.wikimedia.org/wikipedia/commons/1/1a/Hinglaj_Mata_temple.jpg',
  106: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/Kamakhya_Temple.jpg',
  107: 'https://upload.wikimedia.org/wikipedia/commons/d/d7/Jwala_Ji_Temple.jpg',
  108: 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Kalighat_Kali_Temple.jpg',
  109: 'https://upload.wikimedia.org/wikipedia/commons/9/94/Golden_Temple%2C_Amritsar%2C_Punjab_India.jpg',
  110: 'https://upload.wikimedia.org/wikipedia/commons/6/6b/Brihadeeswarar_Temple_Thanjavur.jpg',
  111: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Dwarkadhish_Temple.jpg',
  112: '/images/temples/puri_jagannath.jpg',
  113: 'https://upload.wikimedia.org/wikipedia/commons/8/86/Guruvayur_Temple_East_Nada.jpg',
  114: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Badrinath_Temple_front_view.jpg',
  115: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Krishna_Janmabhoomi_Temple_Mathura.jpg',
  116: '/images/temples/meenakshi_gopuram.jpg',
  117: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Padmanabhaswamy_Temple.jpg',
  118: 'https://upload.wikimedia.org/wikipedia/commons/8/87/Prem_Mandir_-_Vrindavan_2013-02-22_4800.jpg',
  119: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Harsiddhi_temple_Ujjain.jpg',
  120: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Rameswaram_Temple.jpg',
  122: 'https://upload.wikimedia.org/wikipedia/commons/0/07/Kamakshi_Amman_Temple_Kanchipuram.jpg',
  123: 'https://upload.wikimedia.org/wikipedia/commons/8/84/Jogulamba_temple_Alampur.jpg',
  124: 'https://upload.wikimedia.org/wikipedia/commons/6/65/Pashupatinath_Temple_Kathmandu.jpg',
  125: 'https://upload.wikimedia.org/wikipedia/commons/0/07/Kamakshi_Amman_Temple_Kanchipuram.jpg',
  126: '/assets/temples/ambaji.png',
  127: 'https://upload.wikimedia.org/wikipedia/commons/4/47/Konark_Sun_Temple.jpg',
  128: 'https://upload.wikimedia.org/wikipedia/commons/2/22/Ranakpur_Jain_temple.jpg',
  129: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Vaishno_Devi_Temple.jpg',
  130: 'https://upload.wikimedia.org/wikipedia/commons/d/d4/Vindhyavasini_temple.jpg',
  132: 'https://upload.wikimedia.org/wikipedia/commons/5/56/Srikalahasti_temple_1.jpg',
  133: '/assets/temples/arunachala.png',
  134: 'https://upload.wikimedia.org/wikipedia/commons/8/84/Jambukeswarar_Temple_Gopuram.jpg',
  135: 'https://upload.wikimedia.org/wikipedia/commons/1/1a/Ekambareswarar_temple_Gopuram.jpg',
  136: 'https://upload.wikimedia.org/wikipedia/commons/5/56/Srikalahasti_temple_1.jpg',
  137: 'https://upload.wikimedia.org/wikipedia/commons/4/4e/Nataraja_temple.jpg',
  139: 'https://upload.wikimedia.org/wikipedia/commons/5/56/Gangotri_Temple_2013.jpg',
  140: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Yamunotri_temple.jpg',
  141: '/images/temples/puri_jagannath.jpg',
  142: '/assets/temples/amarnath.png',
  151: 'https://upload.wikimedia.org/wikipedia/commons/5/56/Srikalahasti_temple_1.jpg',
  152: 'https://upload.wikimedia.org/wikipedia/commons/9/90/Yadadri_Temple_Gopuram.jpg',
  153: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Bhadrachalam_Temple.jpg',
  154: 'https://upload.wikimedia.org/wikipedia/commons/9/97/Basar_Saraswati_Temple.jpg',
  155: '/images/deities/deity_hanuman.jpg',
  156: 'https://upload.wikimedia.org/wikipedia/commons/8/8b/Annavaram_temple.jpg',
  157: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Simhachalam_Temple_Gopuram.jpg',
  500: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Vemulawada_temple.jpg',
  501: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Ramappa_Temple%2C_Palampet.jpg',
  502: 'https://upload.wikimedia.org/wikipedia/commons/6/6a/Thousand_Pillar_Temple%2C_Hanamkonda.jpg',
  503: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Keesaragutta_Temple.jpg',
  504: 'https://upload.wikimedia.org/wikipedia/commons/4/49/Birla_Mandir_Hyderabad.jpg',
  505: '/images/temples/puri_jagannath.jpg',
  506: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Balkampet_Yellamma_temple.jpg',
  600: '/images/temples/temple_ruined_ancient.jpg',
  601: '/images/temples/temple_vr_sanctum.jpg',
};

// ── 1. Fix Temples ──
function cleanAndFixTemples(filePath) {
  if (!fs.existsSync(filePath)) return;
  const raw = fs.readFileSync(filePath, 'utf8');
  const clean = raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw;
  const list = JSON.parse(clean);

  // Filter out test pollution entries (id >= 1000 or name is 'Pollution Shrine')
  const valid = list.filter(t => t && t.id < 1000 && t.name !== 'Pollution Shrine');

  // Update image URLs
  valid.forEach(t => {
    if (templeImages[t.id]) {
      t.imageUrl = templeImages[t.id];
    } else if (!t.imageUrl || t.imageUrl.includes('photo-1609766857041') || t.imageUrl.startsWith('data:')) {
      t.imageUrl = '/images/temple-placeholder.jpg';
    }
  });

  // Sort by id for predictable order
  valid.sort((a, b) => a.id - b.id);

  fs.writeFileSync(filePath, JSON.stringify(valid, null, 2), 'utf8');
  console.log(`[Temples] Successfully updated ${filePath} (${valid.length} temples)`);
  return valid;
}

const cleanTemples = cleanAndFixTemples('./frontend/public/data/temples.json');
cleanAndFixTemples('./frontend/public/data/temples.hi.json');
cleanAndFixTemples('./frontend/public/data/temples.te.json');
cleanAndFixTemples('./backend/data/temples.json');
cleanAndFixTemples('./backend/database/temples.json');

// ── 2. Fix Yatras ──
const yatraImages = {
  1: '/images/temples/kedarnath_himalayas.jpg', // Himalayan Char Dham
  2: '/assets/temples/bhimashankar.png',        // Jyotirlinga Darshan Tour
  3: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Vaishno_Devi_Temple.jpg', // Vaishno Devi
  4: '/images/temples/meenakshi_gopuram.jpg',   // South Indian Temple Tour
  5: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/Kamakhya_Temple.jpg',     // Sacred Shakti Peetha
  6: '/assets/temples/arunachala.png',          // South India Divya Desam
  7: 'https://upload.wikimedia.org/wikipedia/commons/5/56/Srikalahasti_temple_1.jpg', // Pancha Bhoota Sthalam
  8: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Krishna_Janmabhoomi_Temple_Mathura.jpg', // Krishna Circuit
};

function fixYatras(filePath) {
  if (!fs.existsSync(filePath)) return;
  const list = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  list.forEach(y => {
    if (yatraImages[y.id]) {
      y.imageUrl = yatraImages[y.id];
    }
  });
  fs.writeFileSync(filePath, JSON.stringify(list, null, 2), 'utf8');
  console.log(`[Yatras] Updated ${filePath}`);
}

fixYatras('./frontend/public/data/yatras.json');
fixYatras('./frontend/public/data/yatras.hi.json');
fixYatras('./frontend/public/data/yatras.te.json');
fixYatras('./backend/data/yatras.json');
fixYatras('./backend/database/yatras.json');

// ── 3. Fix Poojas ──
const poojaImages = {
  1:  '/images/deities/deity_shiva.png',
  2:  '/images/deities/deity_krishna.png',
  3:  '/images/deities/deity_shiva.png',
  4:  '/images/deities/deity_ganesh.png',
  5:  '/images/deities/deity_lakshmi.png',
  6:  '/images/deities/deity_saraswati.png',
  7:  '/images/deities/deity_ganesh.png',
  8:  '/images/pandits/pandit_4.jpg',
  9:  '/images/deities/deity_durga.png',
  10: '/images/deities/deity_ganesh.png',
  11: '/images/deities/deity_lakshmi.png',
  12: '/images/deities/deity_radha.png',
  13: '/images/pandits/pandit_4.jpg',
  14: '/images/deities/deity_narsimha.png',
  15: '/images/deities/deity_ganesh.png',
  16: '/images/deities/deity_ganesh.png',
  17: '/images/deities/deity_shiva.png',
  18: '/images/deities/deity_hanuman.jpg',
  19: '/images/deities/deity_krishna.png',
  20: '/images/deities/deity_durga.png',
  21: '/images/deities/deity_hanuman.jpg',
  22: '/images/deities/deity_lakshmi.png',
  23: '/images/deities/deity_ganesh.png',
  24: '/images/deities/deity_ram.png',
  25: '/images/deities/deity_shiva.png',
  26: '/images/deities/deity_durga.png',
  27: '/images/deities/deity_shiva.png',
  28: '/images/deities/deity_gayatri.jpg',
};

function fixPoojas(filePath) {
  if (!fs.existsSync(filePath)) return;
  const list = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  list.forEach(p => {
    if (poojaImages[p.id]) {
      p.imageUrl = poojaImages[p.id];
    }
  });
  fs.writeFileSync(filePath, JSON.stringify(list, null, 2), 'utf8');
  console.log(`[Poojas] Updated ${filePath}`);
}

fixPoojas('./frontend/public/data/poojas.json');
fixPoojas('./frontend/public/data/poojas.hi.json');
fixPoojas('./frontend/public/data/poojas.te.json');
fixPoojas('./backend/data/poojas.json');
fixPoojas('./backend/database/poojas.json');

// ── 4. Fix Events ──
const eventImages = {
  1:  '/images/temple_sunset.jpg',
  2:  '/images/temples/puri_jagannath.jpg',
  7:  '/images/temple_sunset.jpg',
  8:  '/assets/temples/amarnath.png',
  11: '/images/deities/deity_saraswati.png',
  12: '/images/deities/deity_shiva.png',
};

function fixEvents(filePath) {
  if (!fs.existsSync(filePath)) return;
  const list = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  list.forEach(e => {
    if (eventImages[e.id]) {
      e.imageUrl = eventImages[e.id];
    }
  });
  fs.writeFileSync(filePath, JSON.stringify(list, null, 2), 'utf8');
  console.log(`[Events] Updated ${filePath}`);
}

fixEvents('./frontend/public/data/events.json');
fixEvents('./frontend/public/data/events.hi.json');
fixEvents('./frontend/public/data/events.te.json');
fixEvents('./backend/data/events.json');
fixEvents('./backend/database/events.json');

// ── 5. Sync to SQLite DB (dharmasetu.db) ──
const dbPath = path.resolve('./backend/data/dharmasetu.db');
if (fs.existsSync(dbPath) && cleanTemples) {
  const db = new sqlite3.Database(dbPath);
  db.serialize(() => {
    db.run('DELETE FROM temples WHERE CAST(id AS INTEGER) >= 1000');
    console.log('[SQLite] Purged polluted test records from temples table');

    const stmt = db.prepare('INSERT OR REPLACE INTO temples (id, data) VALUES (?, ?)');
    cleanTemples.forEach(t => {
      stmt.run(String(t.id), JSON.stringify(t));
    });
    stmt.finalize(() => {
      console.log(`[SQLite] Synced ${cleanTemples.length} clean temples into SQLite db`);
      db.close();
    });
  });
}
