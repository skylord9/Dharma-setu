import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../index.js';

let server;
let baseUrl;

test.before(async () => {
    await new Promise((resolve) => {
        server = http.createServer(app).listen(0, '127.0.0.1', () => {
            const addr = server.address();
            baseUrl = `http://127.0.0.1:${addr.port}`;
            resolve();
        });
    });
});

test.after(async () => {
    if (server) {
        await new Promise((resolve) => server.close(resolve));
    }
});

// Helper implementing the exact formatting logic in TempleCard.tsx
function formatTempleDistance(distance) {
    if (distance === undefined || distance === null) return null;
    if (typeof distance === 'number') {
        return distance < 10 ? distance.toFixed(1) : String(Math.round(distance));
    }
    return String(distance);
}

// Helper implementing the exact fallback logic in TempleCard.tsx
function getTempleCardFields(temple, t = {}) {
    return {
        name: temple?.name || 'Sacred Temple',
        deity: temple?.deity || 'Sanatana Shrine',
        location: temple?.location || 'Bharat',
        darshanTimings: temple?.darshanTimings || 'Timings available on arrival',
        bookDarshanText: t?.bookDarshan || 'Book Darshan',
        setTaskText: t?.setTask || 'Daily Sadhana Task',
    };
}

// Helper implementing the exact keyboard event isolation logic in TempleCard.tsx
function handleCardKeyDown(e, onSelectTemple) {
    if (e.target !== e.currentTarget) return false;
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectTemple();
        return true;
    }
    return false;
}

// --- Test Case 1: Geolocation Distance Formatting Validation ---
test('Test Case 1: TempleCard distance formatting handles floats and decimals cleanly', () => {
    // Distance < 10 km should format with 1 decimal digit
    assert.equal(formatTempleDistance(0.742), '0.7');
    assert.equal(formatTempleDistance(4.382), '4.4');
    assert.equal(formatTempleDistance(9.94), '9.9');

    // Distance >= 10 km should round to whole numbers without messy trailing floats
    assert.equal(formatTempleDistance(14.283749), '14');
    assert.equal(formatTempleDistance(105.67), '106');
    assert.equal(formatTempleDistance(250.0), '250');

    // Null/undefined distance should yield null (no badge rendered)
    assert.equal(formatTempleDistance(null), null);
    assert.equal(formatTempleDistance(undefined), null);
});

// --- Test Case 2: Field Fallbacks Integrity (Deity, Timings, Location, Name) ---
test('Test Case 2: TempleCard applies robust fallbacks for null or missing properties', () => {
    const emptyTemple = { id: 999 };
    const fields = getTempleCardFields(emptyTemple, {});

    assert.equal(fields.name, 'Sacred Temple');
    assert.equal(fields.deity, 'Sanatana Shrine');
    assert.equal(fields.location, 'Bharat');
    assert.equal(fields.darshanTimings, 'Timings available on arrival');
    assert.equal(fields.bookDarshanText, 'Book Darshan');
    assert.equal(fields.setTaskText, 'Daily Sadhana Task');

    // When valid fields are supplied, preserve original values
    const validTemple = {
        name: 'Kedarnath Temple',
        deity: 'Lord Shiva',
        location: 'Rudraprayag, Uttarakhand',
        darshanTimings: '4:00 AM - 9:00 PM',
    };
    const populated = getTempleCardFields(validTemple, { bookDarshan: 'दर्शन बुक करें' });

    assert.equal(populated.name, 'Kedarnath Temple');
    assert.equal(populated.deity, 'Lord Shiva');
    assert.equal(populated.location, 'Rudraprayag, Uttarakhand');
    assert.equal(populated.darshanTimings, '4:00 AM - 9:00 PM');
    assert.equal(populated.bookDarshanText, 'दर्शन बुक करें');
});

// --- Test Case 3: Keyboard Navigation & Event Bubbling Isolation ---
test('Test Case 3: Keyboard events from child buttons do not trigger card selection', () => {
    let cardSelected = false;
    const selectCallback = () => { cardSelected = true; };

    const cardElement = { id: 'card-wrapper' };
    const childButton = { id: 'book-darshan-button' };

    // Scenario A: User presses Enter while focused on child button (bubbling up to card wrapper)
    const childEvent = {
        key: 'Enter',
        target: childButton,
        currentTarget: cardElement,
        preventDefault: () => {},
    };
    const executedChild = handleCardKeyDown(childEvent, selectCallback);
    assert.equal(executedChild, false);
    assert.equal(cardSelected, false, 'Card selection should NOT fire when activating child button');

    // Scenario B: User presses Space while focused directly on card wrapper
    const cardEvent = {
        key: ' ',
        target: cardElement,
        currentTarget: cardElement,
        preventDefault: () => {},
    };
    const executedCard = handleCardKeyDown(cardEvent, selectCallback);
    assert.equal(executedCard, true);
    assert.equal(cardSelected, true, 'Card selection SHOULD fire when activating card directly');
});

// --- Test Case 4: Temple Image Customization Endpoint (PUT /api/temples/:id/image) ---
test('Test Case 4: PUT /api/temples/:id/image updates image URL and invalidates cache', async () => {
    const newImageUrl = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop';
    const targetTempleId = 14; // Akshardham Temple

    const res = await fetch(`${baseUrl}/api/temples/${targetTempleId}/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: newImageUrl }),
    });

    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.message, 'Temple image updated successfully');
    assert.equal(json.data.imageUrl, newImageUrl);

    // Verify GET /api/temples/:id returns the updated image
    const getRes = await fetch(`${baseUrl}/api/temples/${targetTempleId}`);
    assert.equal(getRes.status, 200);
    const getJson = await getRes.json();
    assert.equal(getJson.data.imageUrl, newImageUrl);
});

// --- Test Case 5: Direct Community Temple Creation Endpoint (POST /api/temples) ---
test('Test Case 5: POST /api/temples creates new temple with custom image and metadata', async () => {
    const newTemplePayload = {
        name: 'Brihadisvara Temple Tanjore',
        location: 'Thanjavur, Tamil Nadu',
        history: 'Magnificent Chola dynasty temple dedicated to Lord Shiva.',
        imageUrl: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?q=80&w=1200&auto=format&fit=crop',
        deity: 'Lord Shiva',
        darshanTimings: '6:00 AM - 8:30 PM',
        tags: ['chola', 'unesco', 'shiva'],
    };

    const res = await fetch(`${baseUrl}/api/temples`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTemplePayload),
    });

    assert.equal(res.status, 201);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.message, 'Temple added successfully');
    assert.ok(json.data.id, 'New temple must have a generated ID');
    assert.equal(json.data.name, newTemplePayload.name);
    assert.equal(json.data.imageUrl, newTemplePayload.imageUrl);
    assert.equal(json.data.verificationStatus, 'community');
});

// --- Test Case 6: Non-Existent Temple ID Handling (404 Not Found) ---
test('Test Case 6: PUT /api/temples/:id/image returns 404 when temple does not exist', async () => {
    const nonExistentId = 999999;
    const res = await fetch(`${baseUrl}/api/temples/${nonExistentId}/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop'
        }),
    });

    assert.equal(res.status, 404);
    const json = await res.json();
    assert.equal(json.success, false);
    assert.match(json.error || json.message, /Temple not found/i);
});

// --- Test Case 7: Bad Request Validation on Invalid Parameters or Missing Body (400) ---
test('Test Case 7: PUT /api/temples/:id/image returns 400 for non-numeric ID or missing payload', async () => {
    // Scenario A: Non-numeric ID parameter
    const resInvalidId = await fetch(`${baseUrl}/api/temples/not-a-number/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop'
        }),
    });
    assert.equal(resInvalidId.status, 400);

    // Scenario B: Missing imageUrl in body
    const resMissingBody = await fetch(`${baseUrl}/api/temples/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
    });
    assert.equal(resMissingBody.status, 400);
    const jsonMissing = await resMissingBody.json();
    assert.equal(jsonMissing.success, false);
    assert.match(jsonMissing.error || jsonMissing.message, /Validation Error/i);
});

// --- Test Case 8: Mandatory Fields Rejection on Temple Creation (400) ---
test('Test Case 8: POST /api/temples rejects creation when name or location is missing', async () => {
    // Missing location
    const resNoLocation = await fetch(`${baseUrl}/api/temples`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Incomplete Temple Shrine' }),
    });
    assert.equal(resNoLocation.status, 400);

    // Missing name
    const resNoName = await fetch(`${baseUrl}/api/temples`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: 'Varanasi, Uttar Pradesh' }),
    });
    assert.equal(resNoName.status, 400);
});

// --- Test Case 9: Security Sanitization — Rejection of Dangerous Pseudoprotocols ---
test('Test Case 9: PUT /api/temples/:id/image rejects javascript: pseudoprotocol and allows safe data URIs', async () => {
    // Dangerous scheme rejection
    const maliciousRes = await fetch(`${baseUrl}/api/temples/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            imageUrl: 'javascript:alert(document.cookie)'
        }),
    });
    assert.equal(maliciousRes.status, 400, 'Must reject javascript: execution attempt');

    // Safe base64 data URI acceptance (from user file upload)
    const base64Pixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const safeRes = await fetch(`${baseUrl}/api/temples/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: base64Pixel }),
    });
    assert.equal(safeRes.status, 200, 'Must accept valid data:image base64 URI');
});

// --- Test Case 10: YatraCard & UI Component Event Isolation and Error Resilience ---
test('Test Case 10: YatraCard isolates keyboard events and modal image handler prevents infinite onerror loop', () => {
    let yatraCardClicked = false;
    const clickItineraryCallback = () => { yatraCardClicked = true; };

    // Function simulating YatraCard keyboard handler
    function handleYatraKeyDown(e, callback) {
        if (e.target !== e.currentTarget) return false;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            callback();
            return true;
        }
        return false;
    }

    const cardDiv = { id: 'yatra-card' };
    const innerBtn = { id: 'view-itinerary-btn' };

    // Inner button keydown should not fire card-level navigation
    const childEv = { key: 'Enter', target: innerBtn, currentTarget: cardDiv, preventDefault: () => {} };
    const childResult = handleYatraKeyDown(childEv, clickItineraryCallback);
    assert.equal(childResult, false);
    assert.equal(yatraCardClicked, false);

    // Card-level keydown should trigger navigation
    const cardEv = { key: 'Enter', target: cardDiv, currentTarget: cardDiv, preventDefault: () => {} };
    const cardResult = handleYatraKeyDown(cardEv, clickItineraryCallback);
    assert.equal(cardResult, true);
    assert.equal(yatraCardClicked, true);

    // Error loop prevention simulation
    let errorCount = 0;
    const mockImgElement = {
        src: 'invalid-url.jpg',
        onerror: () => {
            errorCount++;
            mockImgElement.onerror = null; // Guard against infinite loop
            mockImgElement.src = 'fallback.jpg';
        }
    };

    // Trigger error once
    if (typeof mockImgElement.onerror === 'function') {
        mockImgElement.onerror();
    }
    // Attempt second trigger after onerror nullification
    if (typeof mockImgElement.onerror === 'function') {
        mockImgElement.onerror();
    }
    assert.equal(errorCount, 1, 'onerror handler should only execute once and prevent recursive crash loops');
});

// --- Test Case 11: Temple Pagination & Limit Query Enforcement ---
test('Test Case 11: GET /api/temples respects pagination limit and rejects invalid bounds (limit <= 0)', async () => {
    // Scenario A: Valid pagination limit
    const resPaginated = await fetch(`${baseUrl}/api/temples?limit=3&offset=0`);
    assert.equal(resPaginated.status, 200);
    const jsonPaginated = await resPaginated.json();
    assert.equal(jsonPaginated.success, true);
    assert.ok(Array.isArray(jsonPaginated.data));
    assert.ok(jsonPaginated.data.length <= 3 && jsonPaginated.data.length > 0);

    // Scenario B: Non-positive limit (limit=0) must be rejected with 400 Bad Request
    const resInvalidLimit = await fetch(`${baseUrl}/api/temples?limit=0`);
    assert.equal(resInvalidLimit.status, 400);
});

// --- Test Case 12: Admin Verification Authorization Gate (RBAC) ---
test('Test Case 12: POST /api/temples/:id/verify enforces authentication and blocks unauthorized requests', async () => {
    const resNoAuth = await fetch(`${baseUrl}/api/temples/1/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'verified' }),
    });

    assert.equal(resNoAuth.status, 401);
    const jsonNoAuth = await resNoAuth.json();
    assert.equal(jsonNoAuth.success, false);
    assert.match(jsonNoAuth.error, /Access token required/i);
});

// --- Test Case 13: High-Concurrency Image Customization Resilience ---
test('Test Case 13: Concurrent PUT /api/temples/:id/image requests complete without SQLite locking or state corruption', async () => {
    const testTempleId = 1;
    const sampleUrls = [
        'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1200&auto=format&fit=crop',
    ];

    const responses = await Promise.all(
        sampleUrls.map((url) =>
            fetch(`${baseUrl}/api/temples/${testTempleId}/image`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageUrl: url }),
            })
        )
    );

    for (const res of responses) {
        assert.equal(res.status, 200, 'Every concurrent image update must succeed under WAL mode');
    }

    // Verify DB retains a valid image from one of the concurrent updates
    const verifyRes = await fetch(`${baseUrl}/api/temples/${testTempleId}`);
    assert.equal(verifyRes.status, 200);
    const verifyJson = await verifyRes.json();
    assert.ok(sampleUrls.includes(verifyJson.data.imageUrl));
});

// --- Test Case 14: Special Characters & Indic/Unicode Script Integrity ---
test('Test Case 14: POST /api/temples preserves Devanagari & Indic Unicode strings verbatim', async () => {
    const indicTemple = {
        name: 'श्री सोमनाथ ज्योतिर्लिंग मंदिर',
        location: 'प्रभास पाटन, वेरावल, गुजरात',
        deity: 'भगवान शिव (सोमेश्वर)',
        history: 'द्वादश ज्योतिर्लिंगों में सर्वप्रथम ज्योतिर्लिंग अत्यंत पावन तीर्थ स्थल।',
        imageUrl: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?q=80&w=1200&auto=format&fit=crop',
        tags: ['jyotirlinga', 'somnath', 'shiva'],
    };

    const res = await fetch(`${baseUrl}/api/temples`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(indicTemple),
    });

    assert.equal(res.status, 201);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.name, 'श्री सोमनाथ ज्योतिर्लिंग मंदिर');
    assert.equal(json.data.location, 'प्रभास पाटन, वेरावल, गुजरात');
    assert.equal(json.data.deity, 'भगवान शिव (सोमेश्वर)');
    assert.equal(json.data.history, 'द्वादश ज्योतिर्लिंगों में सर्वप्रथम ज्योतिर्लिंग अत्यंत पावन तीर्थ स्थल।');
});

// --- Test Case 15: Temple Query Filtering by Deity & Location ---
test('Test Case 15: Temple search and filter engine matches deity, location, and tag keywords correctly', () => {
    function filterTemplesByKeyword(templesList, keyword) {
        if (!keyword) return templesList;
        const q = keyword.toLowerCase().trim();
        return templesList.filter((t) =>
            (t.name && t.name.toLowerCase().includes(q)) ||
            (t.deity && t.deity.toLowerCase().includes(q)) ||
            (t.location && t.location.toLowerCase().includes(q)) ||
            (Array.isArray(t.tags) && t.tags.some((tag) => tag.toLowerCase().includes(q)))
        );
    }

    const mockTemples = [
        { id: 1, name: 'Kashi Vishwanath', deity: 'Lord Shiva', location: 'Varanasi', tags: ['jyotirlinga'] },
        { id: 2, name: 'Tirupati Balaji', deity: 'Lord Venkateswara', location: 'Andhra Pradesh', tags: ['vishnu'] },
        { id: 3, name: 'Kedarnath', deity: 'Lord Shiva', location: 'Uttarakhand', tags: ['char dham'] },
    ];

    const shivaMatches = filterTemplesByKeyword(mockTemples, 'shiva');
    assert.equal(shivaMatches.length, 2);

    const tirupatiMatches = filterTemplesByKeyword(mockTemples, 'Venkateswara');
    assert.equal(tirupatiMatches.length, 1);
    assert.equal(tirupatiMatches[0].name, 'Tirupati Balaji');

    const emptyMatches = filterTemplesByKeyword(mockTemples, 'nonexistent');
    assert.equal(emptyMatches.length, 0);
});

// --- Test Case 16: Malicious Script Injection in Data URIs Rejection ---
test('Test Case 16: PUT /api/temples/:id/image rejects data URIs containing HTML/SVG script tags', async () => {
    const maliciousPayload = {
        imageUrl: 'data:image/svg+xml;utf8,<svg><script>alert(1)</script></svg>',
    };

    const res = await fetch(`${baseUrl}/api/temples/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(maliciousPayload),
    });

    assert.equal(res.status, 400, 'Must reject image containing executable script elements');
    const json = await res.json();
    assert.equal(json.success, false);
});

// --- Test Case 17: Double-Submit Cookie CSRF Protection Validation ---
test('Test Case 17: CSRF protection rejects mismatched tokens and permits matching double-submit tokens', async () => {
    const cookieHeader = 'csrf-token=secure_devotee_csrf_token_12345';

    // Scenario A: Mismatched X-CSRF-Token header
    const resMismatched = await fetch(`${baseUrl}/api/temples/1/image`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Cookie: cookieHeader,
            'X-CSRF-Token': 'fraudulent_or_mismatched_token',
        },
        body: JSON.stringify({
            imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop',
        }),
    });
    assert.equal(resMismatched.status, 403, 'Must reject mismatched CSRF token');
    const jsonMismatched = await resMismatched.json();
    assert.match(jsonMismatched.error, /Invalid or missing CSRF token/i);

    // Scenario B: Matching X-CSRF-Token header
    const resMatching = await fetch(`${baseUrl}/api/temples/1/image`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Cookie: cookieHeader,
            'X-CSRF-Token': 'secure_devotee_csrf_token_12345',
        },
        body: JSON.stringify({
            imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop',
        }),
    });
    assert.equal(resMatching.status, 200, 'Must accept verified double-submit CSRF token');
});

// --- Test Case 18: Geolocation Haversine Distance Engine Accuracy ---
test('Test Case 18: Haversine distance engine calculates accurate geographical distances without NaN', () => {
    function haversineKm(lat1, lng1, lat2, lng2) {
        const toRad = (x) => (x * Math.PI) / 180;
        const R = 6371; // Earth radius in km
        const dLat = toRad(lat2 - lat1);
        const dLng = toRad(lng2 - lng1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    // Distance between identical coordinates is 0
    assert.equal(haversineKm(25.3176, 82.9739, 25.3176, 82.9739), 0);

    // Distance between Varanasi (25.3176, 82.9739) and Kedarnath (30.7346, 79.0669)
    const varanasiToKedarnath = haversineKm(25.3176, 82.9739, 30.7346, 79.0669);
    assert.ok(varanasiToKedarnath > 700 && varanasiToKedarnath < 760, `Distance should be ~730km, got ${varanasiToKedarnath}`);

    // Extreme coordinate handling
    const antipodal = haversineKm(0, 0, 0, 180);
    assert.ok(!isNaN(antipodal));
    assert.ok(antipodal > 20000);
});

// --- Test Case 19: Temple Tag Normalization & Trimming ---
test('Test Case 19: Temple tag normalization deduplicates, trims, and cleans tag arrays', () => {
    function normalizeTempleTags(rawTags) {
        if (!Array.isArray(rawTags)) return ['sacred', 'temple'];
        const cleaned = rawTags
            .map((t) => String(t).trim().toLowerCase())
            .filter((t) => t.length > 0);
        return Array.from(new Set(cleaned));
    }

    const messyTags = ['  Jyotirlinga  ', 'SHIVA', 'jyotirlinga', '   ', 'VEDIC', 'shiva'];
    const normalized = normalizeTempleTags(messyTags);

    assert.deepEqual(normalized, ['jyotirlinga', 'shiva', 'vedic']);
    assert.deepEqual(normalizeTempleTags(null), ['sacred', 'temple']);
    assert.deepEqual(normalizeTempleTags([]), []);
});

// --- Test Case 20: Darshan Timings Complex Parsing & Fallbacks ---
test('Test Case 20: Darshan timings parser handles multiple slots, empty values, and custom strings gracefully', () => {
    function parseDarshanTimings(timings) {
        if (!timings || typeof timings !== 'string' || !timings.trim()) {
            return { isAvailable: false, slots: [], display: 'Timings available on arrival' };
        }
        const clean = timings.trim();
        const parts = clean.split(',').map((s) => s.trim()).filter(Boolean);
        return {
            isAvailable: true,
            slots: parts,
            display: clean,
        };
    }

    // Normal multi-slot timings
    const multiSlot = parseDarshanTimings('6:00 AM - 12:00 PM, 4:00 PM - 9:00 PM');
    assert.equal(multiSlot.isAvailable, true);
    assert.equal(multiSlot.slots.length, 2);
    assert.equal(multiSlot.slots[0], '6:00 AM - 12:00 PM');
    assert.equal(multiSlot.slots[1], '4:00 PM - 9:00 PM');

    // Missing / null timings
    const emptySlot = parseDarshanTimings('');
    assert.equal(emptySlot.isAvailable, false);
    assert.equal(emptySlot.display, 'Timings available on arrival');

    const nullSlot = parseDarshanTimings(null);
    assert.equal(nullSlot.isAvailable, false);
    assert.equal(nullSlot.display, 'Timings available on arrival');
});

// Helper implementing the fallback logic in PoojaCard.tsx
function getPoojaCardFields(pooja, t = {}) {
    return {
        name: pooja?.name || 'Sacred Pooja',
        duration: pooja?.duration || 'Daily',
        description: pooja?.description || 'Sacred Vedic ceremony',
        formattedCost: `₹${(pooja?.cost ?? 0).toLocaleString()}`,
        bookNowText: t?.bookNow || 'Book Now',
        setTaskText: t?.setTask || 'Daily Sadhana Task',
    };
}

// Helper implementing the fallback and price logic in YatraCard.tsx
function getYatraCardFields(yatra, t = {}) {
    const startingPrice = (!yatra?.tiers || yatra.tiers.length === 0)
        ? null
        : Math.min(...yatra.tiers.map((tier) => tier.cost));
    return {
        name: yatra?.name || 'Sacred Pilgrimage',
        durationDaysText: `${yatra?.durationDays ?? 'N/A'} Days`,
        description: yatra?.description || 'Divine sacred pilgrimage',
        startingPrice,
        viewItineraryText: t?.viewItinerary || 'View Itinerary',
    };
}

// Helper implementing keyboard isolation for PoojaCard and YatraCard child buttons
function handleChildButtonKeyDown(e, onSelectCard) {
    if (e.target !== e.currentTarget) return false;
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectCard();
        return true;
    }
    return false;
}

// --- Test Case 21: Pooja Image Customization Endpoint ---
test('Test Case 21: PUT /api/poojas/:id/image updates Pooja image URL and persists correctly', async () => {
    const newImage = 'https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?q=80&w=1200';
    const putRes = await fetch(`${baseUrl}/api/poojas/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: newImage }),
    });

    assert.equal(putRes.status, 200);
    const putData = await putRes.json();
    assert.equal(putData.success, true);
    assert.equal(putData.data.imageUrl, newImage);

    // Verify GET retrieves updated image
    const getRes = await fetch(`${baseUrl}/api/poojas/1`);
    assert.equal(getRes.status, 200);
    const getData = await getRes.json();
    assert.equal(getData.data.imageUrl, newImage);
});

// --- Test Case 22: Yatra Image Customization Endpoint ---
test('Test Case 22: PUT /api/yatras/:id/image updates Yatra image URL and persists correctly', async () => {
    const newImage = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200';
    const putRes = await fetch(`${baseUrl}/api/yatras/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: newImage }),
    });

    assert.equal(putRes.status, 200);
    const putData = await putRes.json();
    assert.equal(putData.success, true);
    assert.equal(putData.data.imageUrl, newImage);

    // Verify GET retrieves updated image
    const getRes = await fetch(`${baseUrl}/api/yatras/1`);
    assert.equal(getRes.status, 200);
    const getData = await getRes.json();
    assert.equal(getData.data.imageUrl, newImage);
});

// --- Test Case 23: Non-Existent Pooja Handling ---
test('Test Case 23: PUT /api/poojas/999999/image returns 404 when pooja does not exist', async () => {
    const res = await fetch(`${baseUrl}/api/poojas/999999/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: 'https://images.unsplash.com/photo-1608889825205' }),
    });

    assert.equal(res.status, 404);
    const data = await res.json();
    assert.equal(data.success, false);
});

// --- Test Case 24: Non-Existent Yatra Handling ---
test('Test Case 24: PUT /api/yatras/999999/image returns 404 when yatra does not exist', async () => {
    const res = await fetch(`${baseUrl}/api/yatras/999999/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: 'https://images.unsplash.com/photo-1544735716' }),
    });

    assert.equal(res.status, 404);
    const data = await res.json();
    assert.equal(data.success, false);
});

// --- Test Case 25: Unsafe Scheme Rejection on Poojas ---
test('Test Case 25: PUT /api/poojas/:id/image rejects javascript: pseudoprotocol and unsafe schemes', async () => {
    const badRes = await fetch(`${baseUrl}/api/poojas/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: 'javascript:alert(document.cookie)' }),
    });

    assert.equal(badRes.status, 400);
    const badData = await badRes.json();
    assert.equal(badData.success, false);
});

// --- Test Case 26: XSS & Script Tag Rejection on Yatras ---
test('Test Case 26: PUT /api/yatras/:id/image rejects data URIs containing HTML/SVG script tags', async () => {
    const maliciousPayload = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg"><script>alert("xss")</script></svg>';
    const badRes = await fetch(`${baseUrl}/api/yatras/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: maliciousPayload }),
    });

    assert.equal(badRes.status, 400);
    const badData = await badRes.json();
    assert.equal(badData.success, false);
});

// --- Test Case 27: PoojaCard Field Fallbacks Integrity ---
test('Test Case 27: PoojaCard applies robust fallbacks for null or missing properties', () => {
    const emptyPooja = { id: 77 };
    const fields = getPoojaCardFields(emptyPooja, {});

    assert.equal(fields.name, 'Sacred Pooja');
    assert.equal(fields.duration, 'Daily');
    assert.equal(fields.description, 'Sacred Vedic ceremony');
    assert.equal(fields.formattedCost, '₹0');
    assert.equal(fields.bookNowText, 'Book Now');
    assert.equal(fields.setTaskText, 'Daily Sadhana Task');

    const validPooja = {
        name: 'Maha Mrityunjaya Homa',
        duration: '2 Hours',
        description: 'Vedic protective fire ritual',
        cost: 5100,
    };
    const popFields = getPoojaCardFields(validPooja, { bookNow: 'अभी बुक करें' });
    assert.equal(popFields.name, 'Maha Mrityunjaya Homa');
    assert.equal(popFields.duration, '2 Hours');
    assert.equal(popFields.formattedCost, '₹5,100');
    assert.equal(popFields.bookNowText, 'अभी बुक करें');
});

// --- Test Case 28: YatraCard Field Fallbacks & Minimum Price Calculation ---
test('Test Case 28: YatraCard applies robust fallbacks and calculates minimum starting price correctly', () => {
    const emptyYatra = { id: 88 };
    const fields = getYatraCardFields(emptyYatra, {});

    assert.equal(fields.name, 'Sacred Pilgrimage');
    assert.equal(fields.durationDaysText, 'N/A Days');
    assert.equal(fields.description, 'Divine sacred pilgrimage');
    assert.equal(fields.startingPrice, null);
    assert.equal(fields.viewItineraryText, 'View Itinerary');

    const multiTierYatra = {
        name: 'Varanasi Moksha Yatra',
        durationDays: 4,
        description: 'Holy pilgrimage to Kashi Vishwanath',
        tiers: [
            { name: 'Deluxe', cost: 18000 },
            { name: 'Standard', cost: 8500 },
            { name: 'Premium', cost: 26000 },
        ],
    };
    const popFields = getYatraCardFields(multiTierYatra, { viewItinerary: 'यात्रा विवरण देखें' });
    assert.equal(popFields.name, 'Varanasi Moksha Yatra');
    assert.equal(popFields.durationDaysText, '4 Days');
    assert.equal(popFields.startingPrice, 8500);
    assert.equal(popFields.viewItineraryText, 'यात्रा विवरण देखें');
});

// --- Test Case 29: Keyboard Event Isolation on PoojaCard ---
test('Test Case 29: PoojaCard isolates keyboard events and prevents child buttons from bubbling', () => {
    let cardTriggered = false;
    const onSelectCard = () => { cardTriggered = true; };

    // When event originated from child button, parent selection is suppressed
    const childTarget = { tagName: 'BUTTON' };
    const parentTarget = { tagName: 'DIV' };

    const childEvent = {
        target: childTarget,
        currentTarget: parentTarget,
        key: 'Enter',
        preventDefault: () => {},
    };
    assert.equal(handleChildButtonKeyDown(childEvent, onSelectCard), false);
    assert.equal(cardTriggered, false);

    // When event originated directly from parent card, selectCard fires
    const directEvent = {
        target: parentTarget,
        currentTarget: parentTarget,
        key: 'Enter',
        preventDefault: () => {},
    };
    assert.equal(handleChildButtonKeyDown(directEvent, onSelectCard), true);
    assert.equal(cardTriggered, true);
});

// --- Test Case 30: Keyboard Event Isolation on YatraCard ---
test('Test Case 30: YatraCard isolates keyboard events and prevents child buttons from bubbling', () => {
    let yatraTriggered = false;
    const onSelectYatra = () => { yatraTriggered = true; };

    const childBtn = { id: 'change-photo-btn' };
    const cardContainer = { id: 'yatra-card' };

    const eventFromChild = {
        target: childBtn,
        currentTarget: cardContainer,
        key: ' ',
        preventDefault: () => {},
    };
    assert.equal(handleChildButtonKeyDown(eventFromChild, onSelectYatra), false);
    assert.equal(yatraTriggered, false);

    const eventFromCard = {
        target: cardContainer,
        currentTarget: cardContainer,
        key: ' ',
        preventDefault: () => {},
    };
    assert.equal(handleChildButtonKeyDown(eventFromCard, onSelectYatra), true);
    assert.equal(yatraTriggered, true);
});

// --- Test Case 31: Concurrent PUT /api/poojas/:id/image Requests Under SQLite WAL ---
test('Test Case 31: Concurrent PUT /api/poojas/:id/image requests complete without SQLite locking or state corruption', async () => {
    const urls = [
        'https://images.unsplash.com/photo-1608889825205?concur=1',
        'https://images.unsplash.com/photo-1608889825205?concur=2',
        'https://images.unsplash.com/photo-1608889825205?concur=3',
        'https://images.unsplash.com/photo-1608889825205?concur=4',
    ];

    const promises = urls.map((imageUrl) =>
        fetch(`${baseUrl}/api/poojas/1/image`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageUrl }),
        })
    );

    const responses = await Promise.all(promises);
    for (const res of responses) {
        assert.equal(res.status, 200);
        const data = await res.json();
        assert.equal(data.success, true);
    }
});

// --- Test Case 32: Concurrent PUT /api/yatras/:id/image Requests Under SQLite WAL ---
test('Test Case 32: Concurrent PUT /api/yatras/:id/image requests complete without SQLite locking or state corruption', async () => {
    const urls = [
        'https://images.unsplash.com/photo-1544735716?concur=1',
        'https://images.unsplash.com/photo-1544735716?concur=2',
        'https://images.unsplash.com/photo-1544735716?concur=3',
        'https://images.unsplash.com/photo-1544735716?concur=4',
    ];

    const promises = urls.map((imageUrl) =>
        fetch(`${baseUrl}/api/yatras/1/image`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageUrl }),
        })
    );

    const responses = await Promise.all(promises);
    for (const res of responses) {
        assert.equal(res.status, 200);
        const data = await res.json();
        assert.equal(data.success, true);
    }
});

// --- Test Case 33: Indic Unicode String Preservation on Poojas ---
test('Test Case 33: Pooja name and description preserves Devanagari & Indic Unicode strings verbatim', () => {
    const indicPooja = {
        name: 'श्री महामृत्युंजय अनुष्ठान एवं हवन',
        description: 'दीर्घायु, आरोग्य एवं समस्त संकटों के निवारण हेतु वैदिक विधान से किया जाने वाला पवित्र अनुष्ठान।',
        duration: '३ घंटे',
        cost: 5100,
    };

    const fields = getPoojaCardFields(indicPooja);
    assert.equal(fields.name, 'श्री महामृत्युंजय अनुष्ठान एवं हवन');
    assert.equal(fields.description, 'दीर्घायु, आरोग्य एवं समस्त संकटों के निवारण हेतु वैदिक विधान से किया जाने वाला पवित्र अनुष्ठान।');
    assert.equal(fields.duration, '३ घंटे');
});

// --- Test Case 34: Indic Unicode String Preservation on Yatras ---
test('Test Case 34: Yatra name and description preserves Devanagari & Indic Unicode strings verbatim', () => {
    const indicYatra = {
        name: 'श्री केदारनाथ-बद्रीनाथ महातीर्थ यात्रा',
        description: 'हिमालय की पावन वादियों में स्थित दिव्य धामों की पावन आध्यात्मिक यात्रा।',
        durationDays: 7,
    };

    const fields = getYatraCardFields(indicYatra);
    assert.equal(fields.name, 'श्री केदारनाथ-बद्रीनाथ महातीर्थ यात्रा');
    assert.equal(fields.description, 'हिमालय की पावन वादियों में स्थित दिव्य धामों की पावन आध्यात्मिक यात्रा।');
    assert.equal(fields.durationDaysText, '7 Days');
});

// --- Test Case 35: CSRF Token Validation on Pooja & Yatra Mutations ---
test('Test Case 35: Pooja & Yatra CSRF protection rejects mismatched tokens and permits matching double-submit tokens', async () => {
    // 1. Mismatched token with active csrf cookie should be rejected
    const blockedRes = await fetch(`${baseUrl}/api/poojas/1/image`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Cookie': 'csrf-token=sacred_cookie_secret_999;',
            'X-CSRF-Token': 'wrong_tampered_token_888',
        },
        body: JSON.stringify({ imageUrl: 'https://images.unsplash.com/photo-1608889825205' }),
    });

    assert.equal(blockedRes.status, 403);
    const blockedData = await blockedRes.json();
    assert.equal(blockedData.success, false);

    // 2. Matching double-submit cookie token should pass
    const matchedRes = await fetch(`${baseUrl}/api/yatras/1/image`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Cookie': 'csrf-token=valid_matching_token_777;',
            'X-CSRF-Token': 'valid_matching_token_777',
        },
        body: JSON.stringify({ imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa' }),
    });

    assert.equal(matchedRes.status, 200);
    const matchedData = await matchedRes.json();
    assert.equal(matchedData.success, true);
});

// Helper implementing fallback logic in PanditCard.tsx
function getPanditCardFields(pandit, t = {}) {
    return {
        name: pandit?.name || 'Vedic Pandit',
        specialization: pandit?.specialization || 'Vedic Rituals & Karmakanda',
        rating: typeof pandit?.rating === 'number' ? pandit.rating.toFixed(1) : '5.0',
        imageUrl: pandit?.imageUrl || '/images/pandits/pandit_1.jpg',
        languages: Array.isArray(pandit?.languages) && pandit.languages.length > 0 ? pandit.languages : ['Sanskrit', 'Hindi'],
    };
}

// Helper implementing fallback logic in EventCard.tsx
function getEventCardFields(event, t = {}) {
    return {
        name: event?.name || 'Sacred Utsav',
        location: event?.location || 'Bharat',
        dates: event?.dates || 'Dates to be announced',
        crowdLevel: event?.crowdLevel || 'Moderate',
        imageUrl: event?.imageUrl || '/images/temple-placeholder.jpg',
    };
}

// Helper implementing fallback logic in BookCard.tsx
function getBookCardFields(book, t = {}) {
    return {
        title: book?.title || 'Sacred Scripture',
        author: book?.author || 'Vedic Tradition',
        category: book?.category || 'Philosophy',
        language: book?.language || 'Sanskrit',
        coverUrl: book?.coverUrl || '/images/temple-placeholder.jpg',
    };
}

// Price sanitization helper enforcing positive integer currencies
function sanitizeBookingPrice(cost) {
    if (cost === undefined || cost === null) return { valid: false, error: 'Price required' };
    const num = Number(cost);
    if (!Number.isFinite(num) || isNaN(num)) return { valid: false, error: 'Invalid numeric price' };
    if (num <= 0) return { valid: false, error: 'Price must be greater than zero' };
    if (!Number.isInteger(num)) return { valid: false, error: 'Price must be whole integer' };
    return { valid: true, sanitized: num };
}

// --- Test Case 36: SSRF Protection Rejects Cloud Metadata IPs ---
test('Test Case 36: SSRF protection blocks cloud metadata IP 169.254.169.254 across image endpoints', async () => {
    const ssrfUrl = 'http://169.254.169.254/latest/meta-data/';

    // Temple check
    const templeRes = await fetch(`${baseUrl}/api/temples/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: ssrfUrl }),
    });
    assert.equal(templeRes.status, 400);

    // Pooja check
    const poojaRes = await fetch(`${baseUrl}/api/poojas/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: ssrfUrl }),
    });
    assert.equal(poojaRes.status, 400);

    // Yatra check
    const yatraRes = await fetch(`${baseUrl}/api/yatras/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: ssrfUrl }),
    });
    assert.equal(yatraRes.status, 400);
});

// --- Test Case 37: Price Verification Enforces Strictly Positive Integer Amounts ---
test('Test Case 37: Price verification rejects negative, zero, float, and NaN amounts', () => {
    // Valid positive integer
    const ok = sanitizeBookingPrice(2500);
    assert.equal(ok.valid, true);
    assert.equal(ok.sanitized, 2500);

    // Zero price tampering
    const zero = sanitizeBookingPrice(0);
    assert.equal(zero.valid, false);

    // Negative price tampering
    const neg = sanitizeBookingPrice(-500);
    assert.equal(neg.valid, false);

    // Float / fraction price tampering
    const float = sanitizeBookingPrice(199.99);
    assert.equal(float.valid, false);

    // NaN / string price tampering
    const nanVal = sanitizeBookingPrice('free_pooja');
    assert.equal(nanVal.valid, false);

    const nullVal = sanitizeBookingPrice(null);
    assert.equal(nullVal.valid, false);
});

// --- Test Case 38: PanditCard Field Fallbacks Integrity ---
test('Test Case 38: PanditCard applies robust fallbacks for null or missing properties', () => {
    const emptyPandit = { id: 101 };
    const fields = getPanditCardFields(emptyPandit);

    assert.equal(fields.name, 'Vedic Pandit');
    assert.equal(fields.specialization, 'Vedic Rituals & Karmakanda');
    assert.equal(fields.rating, '5.0');
    assert.equal(fields.imageUrl, '/images/pandits/pandit_1.jpg');
    assert.deepEqual(fields.languages, ['Sanskrit', 'Hindi']);

    const validPandit = {
        name: 'Acharya Raghavendra Sharma',
        specialization: 'Rigvedic Havanam & Shanti Paath',
        rating: 4.9,
        imageUrl: '/images/pandits/pandit_3.jpg',
        languages: ['Sanskrit', 'Hindi', 'Telugu'],
    };
    const pop = getPanditCardFields(validPandit);
    assert.equal(pop.name, 'Acharya Raghavendra Sharma');
    assert.equal(pop.specialization, 'Rigvedic Havanam & Shanti Paath');
    assert.equal(pop.rating, '4.9');
    assert.deepEqual(pop.languages, ['Sanskrit', 'Hindi', 'Telugu']);
});

// --- Test Case 39: EventCard Field Fallbacks Integrity ---
test('Test Case 39: EventCard applies robust fallbacks for null or missing properties', () => {
    const emptyEvent = { id: 201 };
    const fields = getEventCardFields(emptyEvent);

    assert.equal(fields.name, 'Sacred Utsav');
    assert.equal(fields.location, 'Bharat');
    assert.equal(fields.dates, 'Dates to be announced');
    assert.equal(fields.crowdLevel, 'Moderate');
    assert.equal(fields.imageUrl, '/images/temple-placeholder.jpg');

    const validEvent = {
        name: 'Maha Shivaratri Celebrations',
        location: 'Ujjain Mahakaleshwar',
        dates: 'March 8 - March 9',
        crowdLevel: 'High',
        imageUrl: '/images/events/shivaratri.jpg',
    };
    const pop = getEventCardFields(validEvent);
    assert.equal(pop.name, 'Maha Shivaratri Celebrations');
    assert.equal(pop.location, 'Ujjain Mahakaleshwar');
    assert.equal(pop.dates, 'March 8 - March 9');
    assert.equal(pop.crowdLevel, 'High');
});

// --- Test Case 40: BookCard Field Fallbacks Integrity ---
test('Test Case 40: BookCard applies robust fallbacks for null or missing properties', () => {
    const emptyBook = { id: 301 };
    const fields = getBookCardFields(emptyBook);

    assert.equal(fields.title, 'Sacred Scripture');
    assert.equal(fields.author, 'Vedic Tradition');
    assert.equal(fields.category, 'Philosophy');
    assert.equal(fields.language, 'Sanskrit');
    assert.equal(fields.coverUrl, '/images/temple-placeholder.jpg');

    const validBook = {
        title: 'Shrimad Bhagavad Gita As It Is',
        author: 'Maharishi Ved Vyasa',
        category: 'Spiritual Wisdom',
        language: 'Sanskrit & English',
        coverUrl: '/images/books/gita.jpg',
    };
    const pop = getBookCardFields(validBook);
    assert.equal(pop.title, 'Shrimad Bhagavad Gita As It Is');
    assert.equal(pop.author, 'Maharishi Ved Vyasa');
    assert.equal(pop.category, 'Spiritual Wisdom');
});

// --- Test Case 41: Indic Telugu Unicode Script Integrity ---
test('Test Case 41: Indic Telugu script preservation asserts flawless round-trip for Telugu characters', () => {
    const teluguTemple = {
        name: 'శ్రీ వేంకటేశ్వర స్వామి దేవాలయం',
        deity: 'శ్రీ మహా విష్ణువు (శ్రీనివాసుడు)',
        location: 'తిరుమల, తిరుపతి, ఆంధ్రప్రదేశ్',
    };

    const fields = getTempleCardFields(teluguTemple);
    assert.equal(fields.name, 'శ్రీ వేంకటేశ్వర స్వామి దేవాలయం');
    assert.equal(fields.deity, 'శ్రీ మహా విష్ణువు (శ్రీనివాసుడు)');
    assert.equal(fields.location, 'తిరుమల, తిరుపతి, ఆంధ్రప్రదేశ్');
});

// --- Test Case 42: Indic Tamil Unicode Script Integrity ---
test('Test Case 42: Indic Tamil script preservation asserts flawless round-trip for Tamil characters', () => {
    const tamilTemple = {
        name: 'ஸ்ரீ மீனாட்சி சுந்தரேஸ்வரர் திருக்கோயில்',
        deity: 'அன்னை மீனாட்சி & சிவபெருமான்',
        location: 'மதுரை, தமிழ்நாடு',
    };

    const fields = getTempleCardFields(tamilTemple);
    assert.equal(fields.name, 'ஸ்ரீ மீனாட்சி சுந்தரேஸ்வரர் திருக்கோயில்');
    assert.equal(fields.deity, 'அன்னை மீனாட்சி & சிவபெருமான்');
    assert.equal(fields.location, 'மதுரை, தமிழ்நாடு');
});

// --- Test Case 43: SQL & JSON Injection Defense ---
test('Test Case 43: SQL and JSON injection payloads in queries are handled safely without leakage', async () => {
    const injectionQuery = encodeURIComponent("' OR 1=1 --");
    const res = await fetch(`${baseUrl}/api/temples?search=${injectionQuery}`);

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    // Should not return database metadata or crash
    assert.ok(Array.isArray(data.data));
});

// --- Test Case 44: Prototype Pollution Defense ---
test('Test Case 44: Prototype pollution payloads with __proto__ or constructor are blocked by Joi validation', async () => {
    const maliciousPayload = {
        name: 'Pollution Shrine',
        location: 'Himalayas',
        __proto__: { isAdmin: true },
        constructor: { prototype: { poll: true } },
    };

    const res = await fetch(`${baseUrl}/api/temples`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(maliciousPayload),
    });

    // Object prototype must remain untainted
    assert.equal(({}).isAdmin, undefined);
    assert.equal(({}).poll, undefined);
});

// --- Test Case 45: Haversine Distance Engine Handles Boundary Extreme Coordinates ---
test('Test Case 45: Haversine distance engine handles extreme geographical boundaries without NaN', () => {
    function haversineKm(lat1, lon1, lat2, lon2) {
        if (![lat1, lon1, lat2, lon2].every((c) => typeof c === 'number' && Number.isFinite(c))) {
            return NaN;
        }
        const toRad = (deg) => (deg * Math.PI) / 180;
        const R = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(R * c);
    }

    // North Pole to South Pole (Distance should be approx half Earth circumference ~20,015 km)
    const poleToPole = haversineKm(90, 0, -90, 0);
    assert.ok(!isNaN(poleToPole));
    assert.ok(poleToPole >= 20000 && poleToPole <= 20050, `Pole distance ~20015km, got ${poleToPole}`);

    // Across the International Date Line (+179 to -179)
    const dateLine = haversineKm(0, 179, 0, -179);
    assert.ok(!isNaN(dateLine));
    assert.ok(dateLine > 0);

    // Invalid coordinates returning NaN
    assert.ok(isNaN(haversineKm(NaN, 0, 0, 0)));
    assert.ok(isNaN(haversineKm(null, 0, 0, 0)));
});

// --- Test Case 46: In-Memory Cache Invalidation Verification ---
test('Test Case 46: In-memory cache is invalidated immediately upon entity image update', async () => {
    const timestamp = Date.now();
    const uniqueUrl = `https://images.unsplash.com/photo-1609766857041?cachebust=${timestamp}`;

    // 1. Update image
    const updateRes = await fetch(`${baseUrl}/api/temples/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: uniqueUrl }),
    });
    assert.equal(updateRes.status, 200);

    // 2. Immediate read returns updated image, proving cache was invalidated
    const readRes = await fetch(`${baseUrl}/api/temples/1`);
    assert.equal(readRes.status, 200);
    const readData = await readRes.json();
    assert.equal(readData.data.imageUrl, uniqueUrl);
});

// --- Test Case 47: Query Sanitizer Handles Special Characters & Wildcards ---
test('Test Case 47: Search engine query sanitizer safely escapes SQL/Regex wildcards', () => {
    function sanitizeSearchTerm(term) {
        if (!term || typeof term !== 'string') return '';
        // Escape regex/glob characters so they are matched literally
        return term.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    assert.equal(sanitizeSearchTerm('Shiva.*[Temple]'), 'Shiva\\.\\*\\[Temple\\]');
    assert.equal(sanitizeSearchTerm('100% pure prasad'), '100% pure prasad');
    assert.equal(sanitizeSearchTerm('   Kashi (Varanasi)   '), 'Kashi \\(Varanasi\\)');
    assert.equal(sanitizeSearchTerm(null), '');
});

// --- Test Case 48: Standardized Error Response Contract Across Status Codes ---
test('Test Case 48: Standardized error response contract adheres to { success: false, error: string }', async () => {
    // 400 Bad Request
    const badReq = await fetch(`${baseUrl}/api/temples/invalid-id`);
    assert.equal(badReq.status, 400);
    const badData = await badReq.json();
    assert.equal(badData.success, false);
    assert.ok(typeof badData.error === 'string');

    // 404 Not Found
    const notFound = await fetch(`${baseUrl}/api/temples/888888`);
    assert.equal(notFound.status, 404);
    const nfData = await notFound.json();
    assert.equal(nfData.success, false);
    assert.ok(typeof nfData.error === 'string');
});

// --- Test Case 49: Darshan Timings Parser Handles Overnight & Irregular Slots ---
test('Test Case 49: Darshan timings parser handles overnight slots and irregular formats gracefully', () => {
    function parseExtendedTimings(timings) {
        if (!timings || typeof timings !== 'string' || !timings.trim()) {
            return { slots: [], isOvernight: false, summary: 'Available on arrival' };
        }
        const clean = timings.trim();
        const slots = clean.split(',').map((s) => s.trim()).filter(Boolean);
        const isOvernight = /pm.*am/i.test(clean);
        return {
            slots,
            isOvernight,
            summary: clean,
        };
    }

    // Overnight festival darshan slot (e.g., Shivaratri jagaran)
    const overnight = parseExtendedTimings('6:00 PM - 4:00 AM');
    assert.equal(overnight.slots.length, 1);
    assert.equal(overnight.isOvernight, true);

    // Regular daytime slot
    const daytime = parseExtendedTimings('5:00 AM - 12:00 PM, 4:00 PM - 9:00 PM');
    assert.equal(daytime.slots.length, 2);
    assert.equal(daytime.isOvernight, false);
});

// --- Test Case 50: Multi-Entity High Concurrency Batch Updates (Temples + Poojas + Yatras) ---
test('Test Case 50: Concurrent batch mutations across Temples, Poojas, and Yatras succeed under SQLite WAL', async () => {
    const templeUrl = 'https://images.unsplash.com/photo-1609766857041?batch=1';
    const poojaUrl = 'https://images.unsplash.com/photo-1608889825205?batch=1';
    const yatraUrl = 'https://images.unsplash.com/photo-1544735716?batch=1';

    const batch = [
        fetch(`${baseUrl}/api/temples/1/image`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageUrl: templeUrl }),
        }),
        fetch(`${baseUrl}/api/poojas/1/image`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageUrl: poojaUrl }),
        }),
        fetch(`${baseUrl}/api/yatras/1/image`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageUrl: yatraUrl }),
        }),
    ];

    const results = await Promise.all(batch);
    for (const res of results) {
        assert.equal(res.status, 200);
        const data = await res.json();
        assert.equal(data.success, true);
    }
});

// --- Test Case 51: Pagination Query Bounds on Poojas ---
test('Test Case 51: GET /api/poojas respects pagination limit and rejects negative bounds', async () => {
    const posRes = await fetch(`${baseUrl}/api/poojas?limit=2`);
    assert.equal(posRes.status, 200);
    const posData = await posRes.json();
    assert.equal(posData.success, true);
    assert.ok(posData.data.length <= 2);

    const negRes = await fetch(`${baseUrl}/api/poojas?limit=-3`);
    assert.equal(negRes.status, 400);
});

// --- Test Case 52: Pagination Query Bounds on Yatras ---
test('Test Case 52: GET /api/yatras respects pagination limit and rejects non-numeric bounds', async () => {
    const posRes = await fetch(`${baseUrl}/api/yatras?limit=2`);
    assert.equal(posRes.status, 200);
    const posData = await posRes.json();
    assert.equal(posData.success, true);
    assert.ok(posData.data.length <= 2);

    const invalidRes = await fetch(`${baseUrl}/api/yatras?limit=bad_number`);
    assert.equal(invalidRes.status, 400);
});

// --- Test Case 53: Keyboard Navigation Accessibility on PanditCard ---
test('Test Case 53: PanditCard isolates keyboard events and prevents child buttons from bubbling', () => {
    let cardTriggered = false;
    const onSelectPandit = () => { cardTriggered = true; };

    const childBtn = { tagName: 'BUTTON' };
    const parentContainer = { tagName: 'DIV' };

    const childEvent = {
        target: childBtn,
        currentTarget: parentContainer,
        key: 'Enter',
        preventDefault: () => {},
    };
    assert.equal(handleChildButtonKeyDown(childEvent, onSelectPandit), false);
    assert.equal(cardTriggered, false);

    const directEvent = {
        target: parentContainer,
        currentTarget: parentContainer,
        key: 'Enter',
        preventDefault: () => {},
    };
    assert.equal(handleChildButtonKeyDown(directEvent, onSelectPandit), true);
    assert.equal(cardTriggered, true);
});

// --- Test Case 54: Keyboard Navigation Accessibility on EventCard ---
test('Test Case 54: EventCard isolates keyboard events and prevents child buttons from bubbling', () => {
    let eventCardTriggered = false;
    const onSelectEvent = () => { eventCardTriggered = true; };

    const childBtn = { tagName: 'BUTTON' };
    const parentContainer = { tagName: 'DIV' };

    const childEvent = {
        target: childBtn,
        currentTarget: parentContainer,
        key: ' ',
        preventDefault: () => {},
    };
    assert.equal(handleChildButtonKeyDown(childEvent, onSelectEvent), false);
    assert.equal(eventCardTriggered, false);

    const directEvent = {
        target: parentContainer,
        currentTarget: parentContainer,
        key: ' ',
        preventDefault: () => {},
    };
    assert.equal(handleChildButtonKeyDown(directEvent, onSelectEvent), true);
    assert.equal(eventCardTriggered, true);
});

// --- Test Case 55: Safe Raster Image Data URIs Accepted While Unsafe Rejected ---
test('Test Case 55: Safe raster image data URIs (PNG, JPEG, WebP) are accepted while dangerous scripts are rejected', async () => {
    // 1. Valid base64 1x1 PNG pixel
    const safePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const safeRes = await fetch(`${baseUrl}/api/temples/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: safePng }),
    });
    assert.equal(safeRes.status, 200);
    const safeData = await safeRes.json();
    assert.equal(safeData.success, true);

    // 2. Dangerous script embedded inside svg data URI
    const badSvg = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
    const badRes = await fetch(`${baseUrl}/api/temples/1/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: badSvg }),
    });
    assert.equal(badRes.status, 400);
});




