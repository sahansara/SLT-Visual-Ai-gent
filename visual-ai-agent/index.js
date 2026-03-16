import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load the hidden API key from the .env file
dotenv.config();

// Initialize the AI client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function testBrain() {
    console.log("Sending message to AI...");

    try {
        // Send a prompt to the free, fast model
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: "Hello! Explain what a Visual AI Agent is in one short sentence."
        });

        // Print out the AI's reply
        console.log("\nAI Response:");
        console.log(response.text);

    } catch (error) {
        console.error("Oops! Something went wrong:", error);
    }
}

testBrain();