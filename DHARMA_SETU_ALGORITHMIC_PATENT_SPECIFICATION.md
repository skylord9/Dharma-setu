# 📜 DHARMA SETU — PROPRIETARY ALGORITHMIC ARCHITECTURE & PATENT SPECIFICATIONS

**Document Version**: 1.0.0  
**Status**: Patent Specification & Technical Documentation  
**Copyright**: © 2026 Dharma Setu Technologies. All Rights Reserved.

---

## 🏛️ Executive Summary

Dharma Setu utilizes a suite of novel, proprietary algorithms that bridge ancient Vedic wisdom with cutting-edge computer science, spatial computing, acoustics, and offline artificial intelligence. This document details the 4 core patent-pending algorithms powering the platform:

1. **Proof-of-Sankalpa™ (PoSankalpa Engine)**: Cryptographic Spatial & Acoustic Verification of Remote Temple Ritual Execution.
2. **KarmicPath™ Navagraha Engine**: Multi-Constraint Astronavigational Pilgrimage & Remedial Route Optimization.
3. **Dharma-AI Offline Engine**: TF-IDF Fuzzy Synonym Expansion & Scripture Index Search across 160+ Sacred Texts.
4. **Japa Sadhana Audio-Tactile Engine**: Gamified 108-Bead Mala Counter & Leveling Progression Algorithm.

---

## 1. 🪔 Proof-of-Sankalpa™ (PoSankalpa) Algorithm

### 1.1 Field of Invention
Computer Science, Geofencing, Cryptography, Speech Acoustics, and Remote Service Verification.

### 1.2 Problem Statement
Devotees booking remote temple poojas (Sankalpa) online often lack verification that their exact Name and Gotra were chanted by a certified Pujari inside the temple sanctum sanctorum (Garbhagriha) at the designated auspicious Muhurat time window.

### 1.3 Mathematical Formulation
The Overall Trust Score $T \in [0, 100]$ is computed as:

$$T = \text{Clamp}_{0}^{100} \left( 100 - \mathbf{P}_{\text{spatial}}(d) - \mathbf{P}_{\text{temporal}}(\Delta t) - \mathbf{P}_{\text{acoustic}}(f) \right)$$

Where:
- **Spatial Constraint Penalty**: $P_{\text{spatial}}(d) = \min(40, d \times 0.2)$ where $d$ is the Haversine distance in meters between the live execution coordinates and the inner Garbhagriha.
  $$d = 2R \arcsin \left( \sqrt{ \sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right) } \right)$$
- **Temporal Constraint Penalty**: $P_{\text{temporal}}(\Delta t) = 25$ if execution time $t_{\text{exec}} \notin [t_{\text{start}}, t_{\text{end}}]$.
- **Cryptographic Certificate Hash**: Generates a tamper-evident SHA-256 digital signature:
  $$\text{Hash} = \text{SHA256}(\text{BookingID} \parallel \text{Name} \parallel \text{Gotra} \parallel \text{GarbhagrihaCoords} \parallel \text{Timestamp})$$

### 1.4 Primary Code File
- [frontend/src/services/proofOfSankalpaEngine.ts](file:///c:/Users/R%20venkat%20sai/Downloads/dharma-setu/frontend/src/services/proofOfSankalpaEngine.ts)

---

## 2. 🌌 KarmicPath™ Navagraha Astronavigational Engine

### 2.1 Field of Invention
Operations Research, Astronomy, Constrained Optimization, and Personalized Recommendation Engines.

### 2.2 Problem Statement
Existing travel platforms provide generic, static temple lists. They fail to account for a devotee's personal natal astrology (Nakshatra, Rashi), active planetary transits (Sade Sati, Rahu-Ketu), Rahu Kalam window avoidance, and real-time temple crowd wait times.

### 2.3 Mathematical Formulation
The Karmic Utility Score $U(T_i)$ for temple $T_i$ is optimized as:

$$U(T_i) = H(\text{Nakshatra}_{\text{user}}, \text{Planet}_{T_i}) + \delta_{\text{dosha}} \cdot 15 - \beta \cdot \text{WaitTime}(T_i)$$

Where:
- $H \in [65, 98]$ is the planetary friendship matrix score between the ruling planet of the user's birth Nakshatra and the primary deity deity energy of temple $T_i$.
- $\delta_{\text{dosha}} \in \{0, 1\}$ is the boolean indicator if temple $T_i$ offers specific remedial rites for the devotee's active planetary affliction (e.g. Rahu-Ketu or Sade Sati).
- $\beta = 0.25$ is the penalty weight per minute of live queue wait time.

### 2.4 Primary Code File
- [frontend/src/services/karmicPathEngine.ts](file:///c:/Users/R%20venkat%20sai/Downloads/dharma-setu/frontend/src/services/karmicPathEngine.ts)

---

## 3. 📖 Dharma-AI Local Scripture Search Engine

### 3.1 Field of Invention
Natural Language Processing (NLP), Offline Information Retrieval, and Sanskrit Lexicography.

### 3.2 Key Features
1. **Zero External API Dependency**: Runs 100% locally on device with zero cloud server costs.
2. **Levenshtein Distance Fuzzy Matching**: Handles spelling variations in transliterated Sanskrit (e.g. *sloka* $\leftrightarrow$ *shloka*, *pooja* $\leftrightarrow$ *puja*).
3. **80+ Term Synonym Matrix**: Maps English concepts (e.g., "liberation") to technical Vedic terms (*moksha*, *kaivalya*, *mukti*, *nirvana*).

### 3.3 Primary Code Files
- [frontend/src/services/dharmaEngine.ts](file:///c:/Users/R%20venkat%20sai/Downloads/dharma-setu/frontend/src/services/dharmaEngine.ts)
- [frontend/src/services/aiService.ts](file:///c:/Users/R%20venkat%20sai/Downloads/dharma-setu/frontend/src/services/aiService.ts)

---

## 4. 📿 Japa Sadhana Audio-Tactile Engine

### 4.1 Field of Invention
Human-Computer Interaction (HCI), Haptic Feedback, and Gamified Learning Systems.

### 4.2 Algorithm Overview
- **Audio-Tactile Synchronizer**: Triggers Web Audio Synthesizer bell frequencies ($528\,\text{Hz}$ Solfeggio frequency) synced with `navigator.vibrate(40ms)` on each bead tap.
- **Sadhana XP Formula**:
  $$\text{XP}_{\text{gained}} = \text{Count} \times 10 + \text{StreakMultiplier} \times 50$$

### 4.3 Primary Code File
- [frontend/src/components/ChantingZone.tsx](file:///c:/Users/R%20venkat%20sai/Downloads/dharma-setu/frontend/src/components/ChantingZone.tsx)

---

## 🚀 Summary Matrix

| Algorithm Name | Primary Function | Patent Potential | Production Status |
| :--- | :--- | :--- | :--- |
| **Proof-of-Sankalpa™** | Cryptographic geofenced & acoustic ritual verification | 🌟 Very High (Hardware + Software) | ✅ Deployed |
| **KarmicPath™** | Astronavigational personalized temple routing | 🌟 High (Optimization System) | ✅ Deployed |
| **Dharma-AI Local Engine** | Offline scripture NLP & fuzzy search | 🟢 Medium (Software NLP) | ✅ Deployed |
| **Japa Sadhana Engine** | Audio-haptic 108 bead counter & XP progression | 🟢 Medium (HCI Interaction) | ✅ Deployed |
