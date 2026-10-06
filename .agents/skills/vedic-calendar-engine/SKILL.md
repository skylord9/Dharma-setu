---
name: vedic-calendar-engine
description: Computes, validates, and tests Vedic Panchang calculations (Tithi, Nakshatra, Yoga, Karana, Rahu Kalam, Yamaganda, Abhijit Muhurat, ruling deity energies, and festival dates) for Sanatana Dharma DPI workflows.
---

# 🕉️ Vedic Calendar Engine Skill

Use this skill when implementing, testing, or verifying astrological and Panchang computations across the Dharma Setu platform.

## Architecture & Code Locations

- **Calculation Core:** `frontend/src/utils/vedicCalendar.ts`
- **Proof-of-Sankalpa™ Muhurat Validation:** `backend/services/sankalpaProofService.js` (validates temporal alignment with auspicious windows)
- **Festival Catalog & Dates:** `frontend/src/components/FestivalCalendar.tsx` and `backend/data/festivals.json`
- **Panchang Modal & AI Integration:** `frontend/src/components/PanchangModal.tsx` and `backend/routes/ai.js`

---

## 🧮 Core Astronomical & Vedic Computations

### 1. Day Details (`calculateDayDetails(date)`)
Computes:
- **Tithi:** Lunar phase name and index (Pratipada through Purnima/Amavasya).
- **Paksha:** Shukla (Waxing) or Krishna (Waning).
- **Nakshatra:** 27 lunar mansions (Ashwini, Bharani, Rohini, etc.).
- **Ruling Deity & Energy:**
  - Sunday: Surya Bhagavan (`#B45309`)
  - Monday: Mahadeva Shiva (`#1E3A8A`)
  - Tuesday: Hanuman & Mangala (`#B91C1C`)
  - Wednesday: Budha & Sri Ganesha (`#047857`)
  - Thursday: Guru Brihaspati & Maha Vishnu (`#D97706`)
  - Friday: Devi Lakshmi & Shukra (`#BE185D`)
  - Saturday: Shani Devata (`#374151`)
- **Prescribed Daily Mantra & Spiritual Significance.**

### 2. Planetary Muhurat Windows
- **Rahu Kalam:** Inauspicious 90-minute window variable per weekday.
- **Yamaganda:** Secondary caution window.
- **Gulika Kalam:** Favorable for persistent ventures.
- **Abhijit Muhurat:** Midday auspicious window (approximately 11:45 AM - 12:35 PM).

### 3. Vrata & Festival Detection
- Automatic detection of:
  - Ekadashi (11th Tithi)
  - Pradosham (13th Tithi)
  - Purnima (Full Moon) & Amavasya (New Moon)
  - Masa Shivaratri (14th Krishna Tithi)
  - Sankashti Chaturthi (4th Krishna Tithi)

---

## 🧪 Quick Test Command

```bash
# Calculate Panchang for today
node .agents/skills/vedic-calendar-engine/scripts/calculate-panchang.js

# Calculate Panchang for a specific date (YYYY-MM-DD)
node .agents/skills/vedic-calendar-engine/scripts/calculate-panchang.js 2026-11-08
```
