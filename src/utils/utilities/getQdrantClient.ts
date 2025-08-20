import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { QdrantVectorStore } from "@langchain/qdrant";

const getQdrantClient = (embeddings: GoogleGenerativeAIEmbeddings, userId: string): QdrantVectorStore | void => {

    try {

        const quadrantClient = new QdrantVectorStore(embeddings, {

            url: "http://localhost:6333",
            collectionName: `User_${userId}_Docs`

        });

        return quadrantClient;

    } catch (error) {

        console.log(error);

        throw new Error(JSON.stringify(error));

    }

} 

export default getQdrantClient;