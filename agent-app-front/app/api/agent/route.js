import { NextResponse } from 'next/server';
import puppeteer from 'puppeteer';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// The Web Scraper
async function scrapeWebsite(url) {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
        });
        const page = await browser.newPage();

        // Set a realistic user agent to avoid bot detection
        await page.setUserAgent(
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        );

        //timeout
        try {
            await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
        } catch (navError) {
            console.warn('domcontentloaded timed out, trying networkidle2...');
            await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
        }

        const text = await page.evaluate(() => document.body.innerText);
        return text.substring(0, 4000);
    } catch (err) {
        console.error('Scraping failed:', err.message);
        throw new Error(`Could not scrape ${url}: ${err.message}`);
    } finally {
        if (browser) await browser.close();
    }
}

//THE API ENDPOINT
export async function POST(request) {
    try {
        const formData = await request.formData();
        const userCommand = formData.get('userCommand');
        const file = formData.get('file');
        // THE USER UPLOADED A FILE
     
        if (file && file !== 'null' && file.size > 0) {
            console.log(`🤖 Agent: I see a file! Reading the ${file.type}...`);

            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);
            const base64Data = buffer.toString('base64');

            //  Updated to the current supported vision model
            const fileResponse = await groq.chat.completions.create({
                model: "meta-llama/llama-4-scout-17b-16e-instruct", 
                messages: [
                    {
                        role: "user",
                        content: [
                            {
                                type: "text",
                                text: `User request: "${userCommand}". Answer based on the attached image.`,
                            },
                            {
                                type: "image_url",
                                image_url: { url: `data:${file.type};base64,${base64Data}` },
                            },
                        ],
                    },
                ],
            });

            return NextResponse.json({ answer: fileResponse.choices[0].message.content });
        }

       
        console.log("🤖 Agent: No file detected. Evaluating web search...");

        const promptToBrain = `You are an AI assistant. Determine if you need to browse the web to answer the user's request.
        User request: "${userCommand}"
        Respond ONLY with a JSON object. No other text.
        Format: {"needsScraping": true or false, "urlToScrape": "the url here or null"}`;

        const decisionResponse = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            messages: [{ role: "user", content: promptToBrain }],
        });

        const cleanJson = decisionResponse.choices[0].message.content
            .replace(/```json/g, '')
            .replace(/```/g, '')
            .trim();

        let decision;
        try {
            decision = JSON.parse(cleanJson);
        } catch {
            console.error("Failed to parse decision JSON:", cleanJson);
            return NextResponse.json({ error: "Agent could not understand the task. Please rephrase." }, { status: 500 });
        }

        let gatheredData = "";

        if (decision.needsScraping === true && decision.urlToScrape) {
            console.log(`🤖 Agent: Scraping ${decision.urlToScrape}...`);
            try {
                gatheredData = await scrapeWebsite(decision.urlToScrape);
            } catch (scrapeErr) {
                // FIX: Gracefully handle scrape failures instead of crashing
                console.error("Scraping error:", scrapeErr.message);
                return NextResponse.json({
                    error: `Could not load the website. It may be blocking automated access. Try a different URL.`,
                }, { status: 500 });
            }
        }

        const finalResponse = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            messages: [
                {
                    role: "user",
                    content: `The user asked: "${userCommand}". Answer them using ONLY this scraped information: ${gatheredData}`,
                },
            ],
        });

        return NextResponse.json({ answer: finalResponse.choices[0].message.content });

    } catch (error) {
        console.error("Agent error:", error);
        return NextResponse.json({ error: "Agent failed to complete the task." }, { status: 500 });
    }
}