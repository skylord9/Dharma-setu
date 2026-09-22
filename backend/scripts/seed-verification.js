/**
 * Seeds verification status into temples.json
 * Major well-known temples get "verified", some get "pending", rest get "community"
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const templesPath = path.join(__dirname, '..', 'database', 'temples.json');
const temples = JSON.parse(fs.readFileSync(templesPath, 'utf8'));

// Major temples that would realistically have official authorization
const verifiedTempleNames = [
  'Tirumala Venkateswara', 'Tirupati', 'Kedarnath', 'Badrinath', 
  'Jagannath', 'Somnath', 'Kashi Vishwanath', 'Varanasi',
  'Meenakshi', 'Ramanathaswamy', 'Dwarkadhish', 'Mahakaleshwar',
  'Golden Temple', 'Siddhivinayak', 'Shirdi Sai Baba',
  'Akshardham', 'Brihadeshwara', 'Padmanabhaswamy',
  'Kamakhya', 'Lingaraj', 'Konark', 'Khajuraho',
  'ISKCON', 'Vaishno Devi', 'Amarnath',
  'Trimbakeshwar', 'Arunachaleswarar', 'Srirangam',
  'Nataraja', 'Sabarimala', 'Guruvayur',
  'Rameshwaram', 'Puri',
];

// Temples in verification process
const pendingTempleNames = [
  'Ambaji', 'Chotila', 'Hatkeshwar', 'Palitana',
];

let verifiedCount = 0;
let pendingCount = 0;
let communityCount = 0;

for (const temple of temples) {
  const nameL = temple.name.toLowerCase();
  
  if (verifiedTempleNames.some(v => nameL.includes(v.toLowerCase()))) {
    temple.verificationStatus = 'verified';
    temple.verifiedDate = '2025-06-15';
    temple.authorizingBody = getAuthorizingBody(temple.name);
    temple.certificateRef = `DS-VER-${temple.id}-${Date.now().toString(36).slice(-6).toUpperCase()}`;
    temple.totalVerifiedBookings = Math.floor(Math.random() * 5000) + 500;
    verifiedCount++;
  } else if (pendingTempleNames.some(v => nameL.includes(v.toLowerCase()))) {
    temple.verificationStatus = 'pending';
    pendingCount++;
  } else {
    temple.verificationStatus = 'community';
    communityCount++;
  }
}

function getAuthorizingBody(name) {
  const n = name.toLowerCase();
  if (n.includes('tirumala') || n.includes('tirupati')) return 'Tirumala Tirupati Devasthanams (TTD)';
  if (n.includes('kedarnath') || n.includes('badrinath')) return 'Shri Badrinath-Kedarnath Temple Committee';
  if (n.includes('jagannath')) return 'Shree Jagannath Temple Administration';
  if (n.includes('somnath')) return 'Shree Somnath Trust';
  if (n.includes('kashi') || n.includes('varanasi')) return 'Shri Kashi Vishwanath Temple Trust';
  if (n.includes('vaishno')) return 'Shri Mata Vaishno Devi Shrine Board';
  if (n.includes('sabarimala')) return 'Travancore Devaswom Board';
  if (n.includes('guruvayur')) return 'Guruvayur Devaswom Board';
  if (n.includes('meenakshi')) return 'HR&CE Tamil Nadu';
  if (n.includes('padmanabha')) return 'Travancore Devaswom Board';
  if (n.includes('shirdi')) return 'Shri Saibaba Sansthan Trust';
  if (n.includes('siddhivinayak')) return 'Shree Siddhivinayak Ganapati Temple Trust';
  if (n.includes('mahakaleshwar')) return 'Mahakaleshwar Temple Management Committee';
  return 'Temple Administration Committee';
}

fs.writeFileSync(templesPath, JSON.stringify(temples, null, 2), 'utf8');

console.log(`✅ Verification data seeded:`);
console.log(`   Verified: ${verifiedCount}`);
console.log(`   Pending:  ${pendingCount}`);
console.log(`   Community: ${communityCount}`);
console.log(`   Total:    ${temples.length}`);
