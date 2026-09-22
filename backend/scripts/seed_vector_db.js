import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const DATA_DIR = path.join(__dirname, '../../frontend/public/data/book-content');

// Helper to chunk text
function chunkText(text, maxChars = 1000) {
  const chunks = [];
  let currentChunk = '';
  const sentences = text.split(/(?<=[.?!])\s+/);
  
  for (const sentence of sentences) {
    if ((currentChunk.length + sentence.length) > maxChars && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = sentence + ' ';
    } else {
      currentChunk += sentence + ' ';
    }
  }
  if (currentChunk.trim().length > 0) {
    chunks.push(currentChunk.trim());
  }
  return chunks;
}

// Generate embedding using Google GenAI
async function getEmbedding(text) {
  try {
    const response = await ai.models.embedContent({
      model: 'embedding-001',
      contents: text,
    });
    return response.embeddings[0].values;
  } catch (error) {
    console.error('Error generating embedding:', error);
    return null;
  }
}

async function processFile(filePath, filename) {
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  let data;
  try {
    data = JSON.parse(fileContent);
  } catch (e) {
    console.warn(`Skipping invalid JSON: ${filename}`);
    return;
  }

  const title = data.title || filename.replace('.json', '');
  console.log(`Processing: ${title}`);

  // Depending on structure, extract verses or text
  if (data.chapters) {
    for (const chapter of data.chapters) {
      if (chapter.verses) {
        for (const verse of chapter.verses) {
          const content = `${verse.sanskrit || ''} \n ${verse.translation || ''}`.trim();
          if (!content) continue;

          const embedding = await getEmbedding(content);
          if (embedding) {
            await insertChunk({
              book_title: title,
              chapter_title: chapter.title || `Chapter ${chapter.chapter}`,
              verse_number: `Verse ${verse.verse}`,
              sanskrit: verse.sanskrit || '',
              translation: verse.translation || '',
              content: content,
              embedding: `[${embedding.join(',')}]`
            });
          }
        }
      }
    }
  } else if (data.text || data.content) {
    const rawText = data.text || data.content;
    const chunks = chunkText(rawText);
    for (let i = 0; i < chunks.length; i++) {
      const embedding = await getEmbedding(chunks[i]);
      if (embedding) {
        await insertChunk({
          book_title: title,
          chapter_title: '',
          verse_number: `Part ${i + 1}`,
          sanskrit: '',
          translation: '',
          content: chunks[i],
          embedding: `[${embedding.join(',')}]`
        });
      }
    }
  }
}

// Helper for cosine similarity
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

const embeddingsFile = path.join(__dirname, '../data/embeddings.json');
let localEmbeddings = [];

async function insertChunk(chunkData) {
  if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('user:password')) {
    const query = `
      INSERT INTO knowledge_chunks (book_title, chapter_title, verse_number, sanskrit, translation, content, embedding)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;
    const values = [
      chunkData.book_title,
      chunkData.chapter_title,
      chunkData.verse_number,
      chunkData.sanskrit,
      chunkData.translation,
      chunkData.content,
      chunkData.embedding
    ];
    await pool.query(query, values);
  } else {
    // Save to local array
    localEmbeddings.push({
      book_title: chunkData.book_title,
      chapter_title: chunkData.chapter_title,
      verse_number: chunkData.verse_number,
      sanskrit: chunkData.sanskrit,
      translation: chunkData.translation,
      content: chunkData.content,
      embedding: JSON.parse(chunkData.embedding) // parse back from string
    });
  }
}

async function runSeeder() {
  console.log('Starting Vector DB Seeding Process...');
  
  if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('user:password')) {
    try {
      await pool.query('CREATE EXTENSION IF NOT EXISTS vector;');
      console.log('PGVector extension verified.');
    } catch (err) {
      console.error('Failed to create PGVector extension.', err.message);
    }
  } else {
    console.log('Using local JSON Vector Store fallback (No Postgres configured).');
    if (!fs.existsSync(path.join(__dirname, '../data'))) {
      fs.mkdirSync(path.join(__dirname, '../data'), { recursive: true });
    }
  }

  const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
  // For demo, only process the first 5 files so it runs fast!
  const demoFiles = files.slice(0, 5);
  console.log(`Processing ${demoFiles.length} files for RAG...`);
  
  for (const file of demoFiles) {
    await processFile(path.join(DATA_DIR, file), file);
  }

  if (localEmbeddings.length > 0) {
    fs.writeFileSync(embeddingsFile, JSON.stringify(localEmbeddings, null, 2));
    console.log(`Saved ${localEmbeddings.length} vectorized chunks to embeddings.json`);
  }

  console.log('Vector DB Seeding Complete.');
  pool.end();
}

runSeeder().catch(console.error);
