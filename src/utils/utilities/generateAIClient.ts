import { GoogleGenAI } from "@google/genai";

import { config } from "dotenv";

config();

const getAIResponse = async (systemInstruction: string, userPrompt: string): Promise<string | void> => {


    try {

        const googleClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const modelName: string = "gemini-2.0-flash";
        const combinedPrompt = `${systemInstruction}\n\n${userPrompt}`

        const aiResponse = await googleClient.models.generateContent({

            model: modelName,
            contents: combinedPrompt,

        });

        if(aiResponse && aiResponse?.candidates &&  aiResponse.candidates!.length > 0){

            const responseText = aiResponse?.candidates[0]?.content?.parts![0].text;
            
            console.log("The response getting from AI is", responseText);

            return responseText;
            
        }else{

            throw new Error("Failed To Get Response From AI");

        }
        
      

    } catch (error) {

        console.log(error);

    }

}



export default getAIResponse;