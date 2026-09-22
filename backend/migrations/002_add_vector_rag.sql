CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS knowledge_chunks (
  id BIGSERIAL PRIMARY KEY,
  book_title TEXT NOT NULL,
  chapter_title TEXT,
  verse_number TEXT,
  sanskrit TEXT,
  translation TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding vector(768),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create an index for faster similarity search if needed
-- CREATE INDEX ON knowledge_chunks USING hnsw (embedding vector_cosine_ops);
