import EmbeddingService from "./embeddings/embedding.service.js";
import { cosineSimilarity } from "./utils/similarity.js";


async function main() {
  const embeddingService = new EmbeddingService();

  const documents = [
    "Employees can take two days of leave per month.",

    "Employees are entitled to 24 annual leave days.",

    "Passwords must contain at least 8 characters.",

    "Employees can work remotely twice a week.",

    "Unused annual leave can be carried forward.",

    "Salary is credited on the last working day.",
  ];

  const query =
    process.argv.slice(2).join(" ") ||
    "How many days off can I take next month?";

  const queryEmbedding =
    await embeddingService.generateEmbedding(
      query,
      "query"
    );

  const results = [];

  for (const document of documents) {
    const documentEmbedding =
      await embeddingService.generateEmbedding(document);

    const similarity = cosineSimilarity(
      queryEmbedding,
      documentEmbedding
    );

    results.push({
      document,
      similarity,
    });
  }

  results.sort(
    (a, b) => b.similarity - a.similarity
  );

  console.log("Query:", query);

  console.table(results);
}

main().catch(console.error);