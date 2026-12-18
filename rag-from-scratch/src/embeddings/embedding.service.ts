import ollama from "ollama";
export default class EmbeddingService{
    private readonly model="nomic-embed-text";

    async generateEmbedding(text:string,type: "query" | "document" = "document"):Promise<number[]>{

        const prefix = type === "query" ? "search_query: " : "search_document: ";

        const response=await ollama.embed({
            model:this.model,
            input:prefix+text
        });

        const embedding = response.embeddings[0];

        if (!embedding || embedding.length === 0) {
            throw new Error("Failed to generate embedding");
        }

        return embedding;
    }
}