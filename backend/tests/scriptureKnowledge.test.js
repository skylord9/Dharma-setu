import test from 'node:test';
import assert from 'node:assert/strict';
import { scriptureKnowledgeService } from '../services/scriptureKnowledgeService.js';

test('Scripture Knowledge Service - Resolves Canon across Shruti, Smriti, and Itihasa', () => {
    // 1. Vedas
    const rigMatches = scriptureKnowledgeService.findMatchingScriptureFiles('What is the opening hymn of Rigveda?');
    assert.ok(rigMatches.includes('rigveda.json'), 'Should match rigveda.json');

    const samaMatches = scriptureKnowledgeService.findMatchingScriptureFiles('Explain Samaveda chantings and melodies');
    assert.ok(samaMatches.includes('samaveda.json'), 'Should match samaveda.json');

    // 2. Smritis & Dharma Shastras
    const manuMatches = scriptureKnowledgeService.findMatchingScriptureFiles('What are the 10 characteristics of Dharma according to Manu Smriti?');
    assert.ok(manuMatches.includes('manu_smriti.json'), 'Should match manu_smriti.json');

    const smritiMatches = scriptureKnowledgeService.findMatchingScriptureFiles('What does Smruthi and Dharma Shastra say about Ahimsa?');
    assert.ok(smritiMatches.includes('manu_smriti.json') || smritiMatches.includes('parashara_smriti.json'), 'Should match canonical Smritis');

    const parasharaMatches = scriptureKnowledgeService.findMatchingScriptureFiles('What is the primary virtue in Kali Yuga according to Parashara Smriti?');
    assert.ok(parasharaMatches.includes('parashara_smriti.json'), 'Should match parashara_smriti.json');

    // 3. Itihasas & Gitas
    const gitaMatches = scriptureKnowledgeService.findMatchingScriptureFiles('Explain Nishkama Karma from Bhagavad Gita');
    assert.ok(gitaMatches.includes('bhagavad_gita.json'), 'Should match bhagavad_gita.json');

    const ramayanaMatches = scriptureKnowledgeService.findMatchingScriptureFiles('Tell me about Rama and Sita in Valmiki Ramayana');
    assert.ok(ramayanaMatches.includes('ramayana.json'), 'Should match ramayana.json');

    // 4. Mahapuranas
    const garudaMatches = scriptureKnowledgeService.findMatchingScriptureFiles('What does Garuda Purana teach about the journey of the soul and death?');
    assert.ok(garudaMatches.includes('garuda_purana.json'), 'Should match garuda_purana.json');

    const shivaMatches = scriptureKnowledgeService.findMatchingScriptureFiles('Explain Shiva Purana and the glory of Mahadeva');
    assert.ok(shivaMatches.includes('shiva_purana.json'), 'Should match shiva_purana.json');

    // 5. Upanishads
    const kathaMatches = scriptureKnowledgeService.findMatchingScriptureFiles('What did Yama teach Nachiketa in Katha Upanishad?');
    assert.ok(kathaMatches.includes('katha_upanishada.json'), 'Should match katha_upanishada.json');
});

test('Scripture Knowledge Service - Retrieves Authentic Verses with Sanskrit and Translations', () => {
    // Test Rigveda verse retrieval
    const rigVerses = scriptureKnowledgeService.getScriptureContext('Rigveda Agni priest', 2);
    assert.ok(Array.isArray(rigVerses) && rigVerses.length > 0, 'Should return verses');
    assert.ok(rigVerses[0].sanskrit.length > 0, 'Verse must include original Sanskrit');
    assert.ok(rigVerses[0].translation.length > 0, 'Verse must include translation');
    assert.equal(rigVerses[0].bookTitle, 'Rigveda');

    // Test Manu Smriti verse retrieval
    const manuVerses = scriptureKnowledgeService.getScriptureContext('Manu Smriti Satyam bruyat', 2);
    assert.ok(Array.isArray(manuVerses) && manuVerses.length > 0, 'Should return Manu Smriti verses');
    assert.ok(manuVerses[0].sanskrit.includes('सत्यं') || manuVerses[0].sanskrit.includes('मनु'), 'Should include authentic Sanskrit text');

    // Test Garuda Purana verse retrieval
    const garudaVerses = scriptureKnowledgeService.getScriptureContext('Garuda Purana funeral rites death', 2);
    assert.ok(Array.isArray(garudaVerses) && garudaVerses.length > 0, 'Should return Garuda Purana verses');
    assert.ok(garudaVerses[0].translation.length > 0, 'Should contain translation');
});

test('Scripture Knowledge Service - Formats RAG Grounding Snippets Correctly', () => {
    const snippet = scriptureKnowledgeService.formatRagSnippet('Explain the Gayātrī Mantra in Rigveda');
    assert.ok(snippet.includes('=== CANONICAL SCRIPTURE REFERENCE (Ground Truth) ==='), 'Must include RAG header');
    assert.ok(snippet.includes('Moola Sanskrit:'), 'Must include Sanskrit label');
    assert.ok(snippet.includes('Translation:'), 'Must include Translation label');
    assert.ok(snippet.includes('=== END SCRIPTURE REFERENCE ==='), 'Must include RAG footer');
});
