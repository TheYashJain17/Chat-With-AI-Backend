import { CharacterTextSplitter } from "@langchain/textsplitters";

const getTextSplitter = (chunkSize: number): CharacterTextSplitter | void => {

    try {

        const textSplitter = new CharacterTextSplitter({
            chunkSize,
            chunkOverlap: 0,
        });

        return textSplitter;

    } catch (error) {

        console.log(error);

        throw new Error(JSON.stringify(error));

    }

}

export default getTextSplitter;