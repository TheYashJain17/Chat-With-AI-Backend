import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { config } from "dotenv";

config();

const getAIEmbeddings = (): GoogleGenerativeAIEmbeddings | void => {

    try {
        const embeddings = new GoogleGenerativeAIEmbeddings({

            model: "gemini-embedding-001",
            apiKey: process.env.GEMINI_API_KEY,

        })

        return embeddings;

    } catch (error) {

        console.log(error);

        throw new Error(JSON.stringify(error));

    }

}

export default getAIEmbeddings;