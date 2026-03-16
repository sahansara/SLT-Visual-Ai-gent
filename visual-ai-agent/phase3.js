import puppeteer from 'puppeteer';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load the hidden API key
dotenv.config();

// Initialize the AI client
const ai = new GoogleGenAI({});

async function scrapeAndAnalyze() {
    console.log("1. Starting the invisible web browser...");
    
    try {
        //  Launch Puppeteer (the browser)
        const browser = await puppeteer.launch({ headless: true }); // headless: true means it runs invisibly
        const page = await browser.newPage();

        console.log("2. Navigating to the website...");
        // Let's go to the Wikipedia page for Web Scraping
        await page.goto('https://en.wikipedia.org/wiki/Web_scraping', { waitUntil: 'domcontentloaded' });

        console.log("3. Extracting the text from the page...");
        // This command grabs all the visible text from the website's body
        const websiteText = await page.evaluate(() => document.body.innerText);
        
        // Close the browser since we have our data
        await browser.close(); 
        
        console.log("4. Sending the scraped text to Gemini for analysis...");

        //  Send the scraped text to the AI with a prompt
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `I have scraped the following text from a website. Please give me a 3-bullet-point summary of what this page is about.\n\nWebsite Text:\n${websiteText.substring(0, 5000)}` 
            // We use substring(0, 5000) just to send the first part of the page so we don't overload the AI on our first test!
        });

        // Print the AI's summary
        console.log("\n--- AI Website Summary ---");
        console.log(response.text);

    } catch (error) {
        console.error("Oops! Something went wrong during scraping:", error);
    }
}

scrapeAndAnalyze();