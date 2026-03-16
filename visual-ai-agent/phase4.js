import puppeteer from 'puppeteer';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();
const ai = new GoogleGenAI({});

// --- TOOL 1: The Web Scraper ---
async function scrapeWebsite(url) {
    console.log(`   -> [Tool Executing] Opening invisible browser to: ${url}`);
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const text = await page.evaluate(() => document.body.innerText);
    await browser.close();
    return text.substring(0, 3000); // Returning the top part of the page
}

// --- THE AGENT'S BRAIN (The Orchestrator) ---
async function runAgent(userCommand) {
    console.log(`\n👤 Boss (You): "${userCommand}"`);
    console.log("🤖 Agent: Thinking about how to solve this...");

    try {
        // 1. The Decision Phase: Ask the AI *how* to solve the problem
        const promptToBrain = `You are an AI assistant. Determine if you need to browse the web to answer the user's request.
        User request: "${userCommand}"
        Respond ONLY with a JSON object. No other text.
        Format: {"needsScraping": true or false, "urlToScrape": "the url here or null"}`;

        const decisionResponse = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: promptToBrain
        });

        // Parse the AI's JSON decision
        const cleanJson = decisionResponse.text.replace(/```json/g, '').replace(/```/g, '').trim();
        const decision = JSON.parse(cleanJson);

        let gatheredData = "";

        // 2. The Action Phase: The code dynamically executes tools based on the AI's decision
        if (decision.needsScraping === true) {
            console.log(" Agent: I need to use my Web Scraper tool for this task!");
            gatheredData = await scrapeWebsite(decision.urlToScrape);
        } else {
            console.log(" Agent: I don't need tools for this, I already know the answer.");
        }

        // 3. The Synthesis Phase: Create the final answer with the gathered data
        console.log(" Agent: Writing the final report...");
        const finalResponse = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `The user asked: "${userCommand}". Answer them using ONLY this scraped information: ${gatheredData}`
        });

        console.log("\n FINAL ANSWER:");
        console.log(finalResponse.text);

    } catch (error) {
        console.error("Agent encountered an error:", error);
    }
}

// --- TEST THE AGENT ---
// We give it a command, and it figures out the rest!
runAgent("Go to https://en.wikipedia.org/wiki/Software_engineering and give me a 2 sentence summary of what it is.");