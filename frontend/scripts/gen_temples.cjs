const fs = require('fs');
const path = require('path');

const authenticTemples = [
    {
        id: 1,
        name: "Mahakaleshwar Jyotirlinga",
        location: "Ujjain, Madhya Pradesh",
        history: "Mahakaleshwar Temple in Ujjain is one of the twelve Jyotirlingas, revered as the Lord of Time and Death. It is the only 'dakshinamurti' (south-facing) idol.",
        sthalaPurana: "According to the Shiva Purana, a demon named Dushana tormented the people of Avanti (Ujjain). The Brahmins prayed to Lord Shiva, who appeared from the ground, vanquished the demon, and at the request of the devotees, took up permanent residence as Mahakaleshwar Jyotirlinga to protect them.",
        historicalAttacks: [
            "In 1234-35 CE, the temple complex was destroyed by Sultan Shams-ud-din Iltutmish of Delhi. The Jyotirlinga was dismantled and thrown into a nearby pond (Kotitirth).",
            "Devotees secretly preserved the lingam and worshipped it in hiding for over 500 years until the Maratha general Ranoji Shinde rebuilt the temple in the 18th century (1734 CE)."
        ],
        imageUrl: "https://images.unsplash.com/photo-1514222365261-26cceacbba29?q=80&w=800&auto=format&fit=crop",
        lat: 23.1813,
        lng: 75.7663,
        crowdLevel: "Very High",
        darshanTimings: "4 AM - 11 PM (Bhasma Aarti: 4 AM)",
        deity: "Lord Shiva",
        tags: ["jyotirlinga", "shakti peeth", "shiva"],
        estimatedCost: 1200,
        estimatedDays: 1,
        circuitOrder: { "jyotirlinga": 3 },
        featuredOrder: 1
    },
    {
        id: 2,
        name: "Somnath Jyotirlinga",
        location: "Prabhas Patan, Gujarat",
        history: "The Somnath temple is considered the first among the twelve Jyotirlinga shrines of Shiva. It is a symbol of resilience, having been reconstructed several times in the past after repeated destruction by several Muslim invaders and rulers.",
        sthalaPurana: "The Moon God (Chandra) was cursed by his father-in-law Daksha Prajapati to lose his luster. Chandra prayed to Lord Shiva at Prabhas Teerth. Shiva blessed him, restoring his light partially (waxing and waning). In gratitude, Chandra built a golden temple for Shiva, known as Somnath (Lord of the Moon).",
        historicalAttacks: [
            "1024 CE: Attacked and looted by Mahmud of Ghazni, who destroyed the temple and broke the Jyotirlinga.",
            "1299 CE: Destroyed by Alauddin Khalji's army.",
            "1395 CE: Destroyed by Zafar Khan.",
            "1665 CE: Ordered to be destroyed by Mughal Emperor Aurangzeb.",
            "Devotees continually rebuilt the temple. The present structure (Kailash Mahameru Prasad) was rebuilt after India's independence, spearheaded by Sardar Vallabhbhai Patel."
        ],
        imageUrl: "https://images.unsplash.com/photo-1564507592227-0b16867e1a3a?q=80&w=800&auto=format&fit=crop",
        lat: 20.8880,
        lng: 70.4010,
        crowdLevel: "High",
        darshanTimings: "6 AM - 9:30 PM",
        deity: "Lord Shiva",
        tags: ["jyotirlinga", "shiva"],
        estimatedCost: 2000,
        estimatedDays: 1,
        circuitOrder: { "jyotirlinga": 1 },
        featuredOrder: 2
    },
    {
        id: 3,
        name: "Kashi Vishwanath Jyotirlinga",
        location: "Varanasi, Uttar Pradesh",
        history: "Located on the western bank of the holy river Ganga in Varanasi, one of the oldest surviving cities in the world. The temple is dedicated to Lord Shiva, known as Vishvanatha, the 'Ruler of the Universe'.",
        sthalaPurana: "Kashi is believed to be balanced on the trident (Trishul) of Lord Shiva. It is said that those who die in Kashi attain Moksha (liberation from the cycle of birth and death). The Jyotirlinga here manifested to prove Shiva's supremacy when Brahma and Vishnu argued about who was the greatest.",
        historicalAttacks: [
            "1194 CE: Destroyed by Qutb-ud-din Aibak.",
            "1447 CE: Destroyed by Mahmud Sharqi.",
            "1669 CE: Destroyed by Mughal Emperor Aurangzeb, who built the Gyanvapi Mosque on its site.",
            "The original Jyotirlinga was hidden by the head priest in the Gyanvapi well to protect it from Aurangzeb's forces. The current temple was built adjacent to the mosque by Maratha ruler Ahilyabai Holkar in 1780."
        ],
        imageUrl: "https://images.unsplash.com/photo-1631566879854-3406f5fb84ec?q=80&w=800&auto=format&fit=crop",
        lat: 25.3109,
        lng: 83.0104,
        crowdLevel: "Very High",
        darshanTimings: "3 AM - 11 PM",
        deity: "Lord Shiva",
        tags: ["jyotirlinga", "shiva"],
        estimatedCost: 1500,
        estimatedDays: 2,
        circuitOrder: { "jyotirlinga": 9 },
        featuredOrder: 3
    },
    {
        id: 4,
        name: "Sri Venkateswara Temple (TTD)",
        location: "Tirumala, Andhra Pradesh",
        history: "Situated in the Seshachalam Hills, this ancient temple is dedicated to Lord Venkateswara, an incarnation of Vishnu, who is believed to have appeared to save mankind from the trials of Kali Yuga.",
        sthalaPurana: "Lord Vishnu descended to Earth to seek his consort Lakshmi, who had left Vaikuntha. He took the form of Srinivasa and married Padmavati. To pay for the wedding expenses, he took a loan from Kubera, the god of wealth, promising to repay it with interest until the end of Kali Yuga. Devotees donate wealth to help him repay this debt.",
        historicalAttacks: [
            "Due to its remote location and the protection of local rulers (Pallavas, Cholas, Vijayanagara Empire, and later Marathas), Tirumala remained largely protected from the major invasions that destroyed other temples.",
            "During the invasion of South India by Malik Kafur and later during the Carnatic wars, the temple wealth was hidden, and the deity was protected by the steadfast devotion of the priests and local kingdoms."
        ],
        imageUrl: "https://images.unsplash.com/photo-1514222365261-26cceacbba29?q=80&w=800&auto=format&fit=crop",
        lat: 13.6833,
        lng: 79.3472,
        crowdLevel: "Very High",
        darshanTimings: "Open 24 hours (with specific breaks)",
        deity: "Lord Venkateswara (Vishnu)",
        tags: ["vishnu", "vaishnava", "tirumala"],
        estimatedCost: 3000,
        estimatedDays: 2,
        featuredOrder: 4
    },
    {
        id: 5,
        name: "Arunachaleswarar Temple",
        location: "Tiruvannamalai, Tamil Nadu",
        history: "Representing the element of Fire (Agni Lingam), this grand temple is at the base of the Arunachala hill, considered a manifestation of Shiva. It is a major center for the Shaiva sect.",
        sthalaPurana: "When Brahma and Vishnu contested for superiority, Shiva appeared as an endless column of fire (Jyotirlinga) to vanquish their ego. When they couldn't find its top or bottom, Shiva took the form of the Arunachala Hill to cool down, declaring it to be his embodiment on Earth.",
        historicalAttacks: [
            "The temple was briefly occupied and damaged during the Carnatic Wars and the invasion by Tipu Sultan in the 18th century.",
            "Despite these conflicts, the massive temple complex and its towering gopurams stood firm, heavily supported and restored by the Vijayanagara kings and Nayakas."
        ],
        imageUrl: "https://images.unsplash.com/photo-1514222365261-26cceacbba29?q=80&w=800&auto=format&fit=crop",
        lat: 12.2319,
        lng: 79.0677,
        crowdLevel: "High",
        darshanTimings: "5:30 AM - 12:30 PM, 4:00 PM - 9:30 PM",
        deity: "Lord Shiva",
        tags: ["panchabhoota", "shiva"],
        estimatedCost: 2200,
        estimatedDays: 1,
        circuitOrder: { "panchabhoota": 3 },
        featuredOrder: 5
    },
    {
        id: 6,
        name: "Kedarnath Jyotirlinga",
        location: "Kedarnath, Uttarakhand",
        history: "Nestled in the Garhwal Himalayas, Kedarnath is one of the most revered Jyotirlingas and a part of the Chota Char Dham Yatra. It is accessible only for six months a year due to extreme weather.",
        sthalaPurana: "After the Kurukshetra war, the Pandavas sought Shiva to absolve their sins of killing their kin. Shiva, not wanting to forgive them easily, took the form of a bull (Nandi) and hid in the Himalayas. When Bhima spotted the bull, it dove into the ground. Bhima caught its hump. The hump remained in Kedarnath, while other parts of the bull appeared at the Panch Kedar sites.",
        historicalAttacks: [
            "The temple has faced extreme natural disasters rather than human invasions. The most significant was the 2013 North India floods.",
            "Despite massive devastation in the surrounding area, a large boulder famously stopped right behind the temple, diverting the floodwaters and miraculously saving the ancient structure and the devotees inside."
        ],
        imageUrl: "https://images.unsplash.com/photo-1560179739-c5d947aa3b05?q=80&w=800&auto=format&fit=crop",
        lat: 30.7352,
        lng: 79.0669,
        crowdLevel: "Very High",
        darshanTimings: "4 AM - 9 PM (Seasonal: Apr-Nov)",
        deity: "Lord Shiva",
        tags: ["jyotirlinga", "himalayan char dham", "shiva"],
        estimatedCost: 5500,
        estimatedDays: 4,
        circuitOrder: { "jyotirlinga": 11, "himalayan_char_dham": 3 },
        featuredOrder: 6
    },
    {
        id: 7,
        name: "Badrinath Temple",
        location: "Badrinath, Uttarakhand",
        history: "Located on the banks of the Alaknanda River, Badrinath Temple is a sacred abode of Lord Vishnu. The main idol is a black Saligram stone believed to be self-manifested.",
        sthalaPurana: "Lord Vishnu performed severe penance at this spot. To protect him from the harsh weather, Goddess Lakshmi took the form of a Badri tree (jujube) and spread her branches over him. Pleased by her devotion, Vishnu named the place Badrikashram.",
        historicalAttacks: [
            "In the past, the region faced attacks and the idol was thrown into the Alaknanda River by invaders (or Buddhists, according to some historical accounts).",
            "Adi Shankaracharya recovered the idol from the Narad Kund and re-established it in a cave near the Tapt Kund in the 8th century. It was later moved to the present temple."
        ],
        imageUrl: "https://images.unsplash.com/photo-1625439975764-44b41debd807?q=80&w=800&auto=format&fit=crop",
        lat: 30.7433,
        lng: 79.4938,
        crowdLevel: "High",
        darshanTimings: "4:30 AM - 9 PM (Seasonal: Apr-Nov)",
        deity: "Lord Vishnu",
        tags: ["char dham", "himalayan char dham", "vishnu", "vaishnava"],
        estimatedCost: 4500,
        estimatedDays: 3,
        circuitOrder: { "char_dham": 4, "himalayan_char_dham": 4 },
        featuredOrder: 7
    },
    {
        id: 8,
        name: "Jagannath Temple",
        location: "Puri, Odisha",
        history: "A monumental temple dedicated to Lord Jagannath (a form of Vishnu), along with his siblings Balabhadra and Subhadra. It is one of the Char Dham pilgrimage sites, famous for its annual Ratha Yatra.",
        sthalaPurana: "King Indradyumna wanted to build a temple for Vishnu. The divine architect Vishwakarma agreed to carve the idols from a sacred log, on the condition of absolute privacy. Impatient, the king opened the door, causing Vishwakarma to vanish, leaving the idols unfinished (without hands or feet). The Lord declared he would reside in this unique form.",
        historicalAttacks: [
            "The temple was attacked 18 times between 1340 and 1733 CE by various Muslim rulers and generals, including Firoz Shah Tughlaq and Kalapahad.",
            "During these invasions, the servitors (Pandas) would secretly move the sacred idols to hidden locations in the mountains or islands of Chilika Lake, enduring immense hardships to protect the Lord."
        ],
        imageUrl: "https://images.unsplash.com/photo-1514222365261-26cceacbba29?q=80&w=800&auto=format&fit=crop",
        lat: 19.8048,
        lng: 85.8182,
        crowdLevel: "Very High",
        darshanTimings: "5:30 AM - 10 PM",
        deity: "Lord Jagannath (Vishnu)",
        tags: ["char dham", "krishna", "vishnu", "vaishnava"],
        estimatedCost: 3000,
        estimatedDays: 2,
        circuitOrder: { "char_dham": 1 },
        featuredOrder: 8
    },
    {
        id: 9,
        name: "Mallikarjuna Jyotirlinga",
        location: "Srisailam, Andhra Pradesh",
        history: "Situated on the banks of the Krishna River, Mallikarjuna is unique as it is both a Jyotirlinga and a Shakti Peeth.",
        sthalaPurana: "Lord Shiva and Parvati came to the Srisailam hills to pacify their son Kartikeya, who was angry about Ganesha's marriage. Shiva manifested as Mallikarjuna, and Parvati as Bhramaramba to stay close to their son.",
        historicalAttacks: [
            "The temple faced threats during the reign of the Bahmani Sultanate and later the Qutb Shahis.",
            "It was famously protected and heavily patronized by the Vijayanagara Kings, and later by Chhatrapati Shivaji Maharaj, who built a gopuram to secure the temple."
        ],
        imageUrl: "https://images.unsplash.com/photo-1514222365261-26cceacbba29?q=80&w=800&auto=format&fit=crop",
        lat: 16.074,
        lng: 78.868,
        crowdLevel: "High",
        darshanTimings: "4:30 AM - 10 PM",
        deity: "Lord Shiva & Goddess Parvati",
        tags: ["jyotirlinga", "shakti peeth", "shiva", "shakta"],
        estimatedCost: 3000,
        estimatedDays: 2,
        circuitOrder: { "jyotirlinga": 2 },
        featuredOrder: 9
    },
    {
        id: 10,
        name: "Baidyanath Jyotirlinga",
        location: "Deoghar, Jharkhand",
        history: "Baidyanath Jyotirlinga is one of the twelve Jyotirlingas, known as a place where diseases are cured. It is also a Shakti Peeth where the heart of Sati fell.",
        sthalaPurana: "The demon king Ravana performed severe penance here to get Shiva's boon. He cut off his heads one by one and offered them to Shiva. Pleased, Shiva descended to cure Ravana, acting as a physician (Vaidya), hence the name Baidyanath. Shiva also gave Ravana a Jyotirlinga, on the condition that he shouldn't place it on the ground until he reached Lanka. The gods tricked Ravana into placing it here, and it became fixed to the earth.",
        historicalAttacks: [
            "The region of Deoghar was relatively insulated from major Islamic invasions, though it suffered minor raids.",
            "Local tribal leaders and later Rajput kings fiercely defended the sacred site, ensuring continuous worship."
        ],
        imageUrl: "https://images.unsplash.com/photo-1514222365261-26cceacbba29?q=80&w=800&auto=format&fit=crop",
        lat: 24.4925,
        lng: 86.6997,
        crowdLevel: "High",
        darshanTimings: "4 AM - 9 PM",
        deity: "Lord Shiva",
        tags: ["jyotirlinga", "shakti peeth", "shiva"],
        estimatedCost: 2000,
        estimatedDays: 2,
        circuitOrder: { "jyotirlinga": 9 },
        featuredOrder: 10
    }
];

fs.writeFileSync(path.join(__dirname, '..', 'public', 'data', 'temples.json'), JSON.stringify(authenticTemples, null, 2));
fs.writeFileSync(path.join(__dirname, '..', 'public', 'data', 'temples.hi.json'), JSON.stringify(authenticTemples, null, 2));
fs.writeFileSync(path.join(__dirname, '..', 'public', 'data', 'temples.te.json'), JSON.stringify(authenticTemples, null, 2));

console.log('Authentic temples generated.');
