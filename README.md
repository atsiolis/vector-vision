# 🎬 Vector Vision

**Vector Vision** is an AI-powered movie recommendation engine. Unlike traditional search, it uses **Semantic Search** to understand the context of your request. If you ask for "a movie about space that makes you cry," it doesn't just look for those words—it understands the emotional weight of your query and finds matches using vector mathematics.

---

## 🛠 Part 1: Data Pipeline & Setup

This section covers how we process raw movie data and store it in our Vector Database (**Supabase**).

### 1. Document Splitting

We use **LangChain’s** `RecursiveCharacterTextSplitter` to break down our `movies.txt` file. This ensures that the context provided to the AI is concise and relevant.

* **Chunk Size:** 250 characters
* **Overlap:** 35 characters (to ensure no context is lost between chunks)

### 2. Generating Embeddings

Each text chunk is sent to the **OpenAI `text-embedding-ada-002**` model. This converts human language into a 1536-dimensional vector (a list of numbers) that represents the "meaning" of the text.

### 3. Vector Storage

The vectors and their corresponding text are stored in **Supabase** using the `pgvector` extension.

* **The Logic:** Before every fresh upload, the system automatically clears the table to prevent duplicate recommendations.

---

## 🤖 Part 2: The Recommender Bot

Once the database is populated, the frontend interacts with the data using a 3-step process:

### 1. Query Embedding

When a user types a prompt, that prompt is immediately converted into a vector using the same OpenAI embedding model used in Part 1.

### 2. Semantic Matching (The "Brain")

We use a **PostgreSQL Remote Procedure Call (RPC)** called `match_movies`. This performs a cosine similarity search in the database to find the top 4 movie chunks that most closely match the user's intent.

### 3. Conversational Response (GPT-4)

The bot doesn't just show raw data. It takes the matched movie context and the user's question and sends them to **GPT-4**.

* **System Prompt:** The AI is instructed to act as an "enthusiastic movie expert" chatting with a friend.
* **Accuracy:** If the answer isn't in the provided context, the bot is programmed to say, "Sorry, I don't know the answer," rather than hallucinating.

---

## 🚀 Getting Started

### 1. Environment Variables

Create a `.env` file in the root directory:

```env
VITE_OPENAI_API_KEY=your_openai_key
VITE_SUPABASE_API_KEY=your_supabase_anon_key
VITE_SUPABASE_URL=your_supabase_project_url

```

### 2. Installation & Run

```bash
# Install dependencies
npm install

# Start the development server
npm start

```

### 3. Database Function

Ensure you have the following function in your Supabase SQL editor to allow the bot to search:

```sql
create or replace function match_movies (
  query_embedding vector(1536),
  match_threshold float,
  match_count int
)
returns table (
  id bigint,
  content text,
  similarity float
)
language sql stable
as $$
  select
    movies.id,
    movies.content,
    1 - (movies.embedding <=> query_embedding) as similarity
  from movies
  where 1 - (movies.embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
$$;

```
