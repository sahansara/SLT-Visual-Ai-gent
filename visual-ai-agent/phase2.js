import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load the hidden API key
dotenv.config();

// Initialize the AI client
const ai = new GoogleGenAI({});

async function readDocument() {
    console.log("1. Uploading PDF to Gemini's vision engine...");

    try {
        // Upload the physical file to Google's servers
        const myFile = await ai.files.upload({
            file: './sample.pdf',
            config: { mimeType: 'application/pdf' }
        });
        
        console.log("Upload successful! Analyzing the file...");

        //  Send the uploaded file AND your prompt to the AI
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: [
                //We specifically format the uploaded file into a fileData object
                { 
                    fileData: { 
                        fileUri: myFile.uri, 
                        mimeType: myFile.mimeType 
                    } 
                },
                "Read this document. What is the main topic? Are there any important names or numbers? Please format your answer cleanly. give me jason type"
            ]
        });

        //  Print the result
        console.log("\nAI Document Analysis:");
        console.log(response.text);

    } catch (error) {
        console.error("Oops! Something went wrong:", error);
    }
}

readDocument();