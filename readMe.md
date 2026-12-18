# RAG from scratch with Node.js and TypeScript

How does a search for **“When will I get paid?”** find a policy that says **“Salary is credited on the last working day”**? The two sentences share no keywords, yet they describe the same topic.

This short tutorial explores **Retrieval-Augmented Generation (RAG)** through an employee handbook. A RAG application retrieves relevant passages and gives them to a language model as context for answering a question.

The current command-line demo covers **semantic search**. It ranks six sample policies by meaning. The diagrams show how that search fits into a complete RAG application.

## 1. Understand the two pipelines

### Document ingestion (indexing)

When someone uploads a PDF, the application extracts the text and splits it into smaller passages called **chunks**. It generates an embedding for each chunk and stores it alongside the original text and metadata, such as the filename and page number. This lets the application find and cite the passage later.

![Indexing a leave policy PDF by extracting text, splitting it into chunks, generating embeddings and storing them in PostgreSQL with pgvector](./image.png)

### Retrieval and generation

When someone asks a question, the application embeds it with the same model and searches for nearby chunk vectors. It can optionally rerank the results before sending the best passages and the question to a language model.

![Retrieving policy passages, optionally reranking them and sending them to a language model to answer with sources](./image-1.png)

For example, the question “How many days off can I take next month?” retrieves the monthly leave policy. A model could then answer “You can take up to two days of leave next month.” The policy alone cannot tell you how much leave you personally have left.

## 2. Set up Ollama

Install [Node.js](https://nodejs.org/) with npm and [download Ollama](https://ollama.com/download). Start Ollama, then run these commands in a terminal.

```bash
ollama pull nomic-embed-text
ollama list
```

Check that `nomic-embed-text` appears in the list.

**Ollama** runs models locally. **nomic-embed-text** is the pretrained model that turns text into a list of numbers called an *embedding*. Passages with related meanings tend to produce vectors that point in similar directions.

| Input | Example embedding, shortened for illustration |
| --- | --- |
| I want to take leave | `[0.023, -0.041, 0.067, ...]` |

The embedding helps us find relevant text. A separate generative model, such as Gemini or a local LLM, can use that text to write an answer.

## 3. Run the semantic search demo

From the `rag-from-scratch` folder containing `package.json`, install the dependencies and run the default question.

```bash
npm install
npx tsx src/index.ts
```

Pass a different question in quotes to change the search.

```bash
npx tsx src/index.ts "When will I get paid?"
```

### Read the results

![Terminal output showing the monthly leave policy ranked first for days off and the salary policy ranked first for payday](./image-2.png)

| Question | Highest-ranked policy | Cosine similarity |
| --- | --- | ---: |
| How many days off can I take next month? | Employees can take two days of leave per month. | 0.7951 |
| When will I get paid? | Salary is credited on the last working day. | 0.7077 |

The scores above are rounded from the terminal output. **Cosine similarity** measures how closely two vectors point in the same direction. Higher scores indicate a closer match. A score of 0.7951 does not mean the answer has a 79.51% chance of being correct.

The first query is a useful test. Both the annual and monthly policies mention leave, but “next month” makes the monthly rule more relevant. It ranked above the annual rule, which scored 0.6879.

**Try it yourself.** Predict which policy will rank first, then run the following query.

```bash
npx tsx src/index.ts "Can I work from home twice a week?"
```

Look for “Employees can work remotely twice a week.” Try rephrasing the question and compare the rankings.

## 4. Build toward a complete RAG application

| Technology | Purpose |
| --- | --- |
| Node.js | Run the backend |
| TypeScript | Add type checking |
| Ollama | Run AI models locally |
| nomic-embed-text | Generate document and query embeddings |
| Express.js | Expose REST endpoints for uploads and questions |
| Multer | Receive uploaded documents |
| PDF parser | Extract text from PDFs |
| PostgreSQL | Store passages and source metadata |
| pgvector | Store vectors and search by similarity |
| Docker | Run local infrastructure |
| Gemini or a local LLM | Generate answers from retrieved passages |
| React | Build the frontend in a later stage |

Start by storing the six sample policies and their embeddings in PostgreSQL with pgvector. Run the same two questions and compare the top results with the terminal output above. Once retrieval works, add PDF ingestion and answer generation. Have the model cite its sources and say when the retrieved passages do not contain enough information.
