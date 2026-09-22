const fs = require('fs');
const path = require('path');

const UNPLASH_BASE = "https://images.unsplash.com/photo-";
const IMG_MAPPINGS = {
  // Temples
  "Kedarnath": "1560179739-c5d947aa3b05?q=80&w=800&auto=format&fit=crop",
  "Badrinath": "1625439975764-44b41debd807?q=80&w=800&auto=format&fit=crop",
  "Rameshwaram": "1582510003544-4d20ae75267b?q=80&w=800&auto=format&fit=crop",
  "Somnath": "1564507592227-0b16867e1a3a?q=80&w=800&auto=format&fit=crop",
  "Kashi Vishwanath": "1631566879854-3406f5fb84ec?q=80&w=800&auto=format&fit=crop",
  // Poojas
  "Rudra Abhishek": "1591035515324-4f05bd2eb470?q=80&w=800&auto=format&fit=crop",
  "Satyanarayan": "1623351980753-9097ee2ab814?q=80&w=800&auto=format&fit=crop",
  "Maha Mrityunjaya": "1615654523910-c0813f890250?q=80&w=800&auto=format&fit=crop",
  "Ganesha Homa": "1568285521990-b19b6eb512c0?q=80&w=800&auto=format&fit=crop",
  "Lakshmi Kubera": "1636136270908-1bc04803d274?q=80&w=800&auto=format&fit=crop",
  // Products
  "Rudraksha Mala": "1599839619722-39751411ea63?q=80&w=800&auto=format&fit=crop",
  "Spatik Lingam": "1606821805561-eb663412a832?q=80&w=800&auto=format&fit=crop",
  "Navagraha Yantra": "1611080924771-4cd4a382fec9?q=80&w=800&auto=format&fit=crop",
  // Yatras
  "Chardham": "1588825838421-2e21976f9202?q=80&w=800&auto=format&fit=crop",
  "Kashi": "1586524823157-2e65d956bc5f?q=80&w=800&auto=format&fit=crop",
};

const DEFAULT_IMG = "1514222365261-26cceacbba29?q=80&w=800&auto=format&fit=crop"; // generic temple

const processFile = (filePath) => {
  if (!fs.existsSync(filePath)) return;
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  const updatedData = data.map(item => {
    let imgId = DEFAULT_IMG;
    for (const [key, val] of Object.entries(IMG_MAPPINGS)) {
      if (item.name && item.name.includes(key)) {
        imgId = val;
        break;
      }
    }
    // Specific check for rudraksha
    if (item.name && item.name.toLowerCase().includes('rudraksha')) imgId = IMG_MAPPINGS["Rudraksha Mala"];
    
    return {
      ...item,
      imageUrl: UNPLASH_BASE + imgId
    };
  });
  
  fs.writeFileSync(filePath, JSON.stringify(updatedData, null, 4));
  console.log(`Updated ${filePath}`);
};

const dataDir = path.join(__dirname, '..', 'public', 'data');
['poojas.json', 'temples.json', 'yatras.json', 'products.json'].forEach(file => {
  processFile(path.join(dataDir, file));
});
