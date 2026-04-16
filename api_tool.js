import { ChatGoogle } from "@langchain/google";
import { tool, HumanMessage } from "langchain";
import * as dotenv from "dotenv";
import * as z from "zod";

dotenv.config();

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const MODEL = process.env.MODEL;

const searchUrl = "https://en.wikipedia.org/w/rest.php/v1/search/page"
const headers = {'User-Agent': 'langchain-tool-test/1.0 (msnappco@ucsc.edu)'}
const topic = "a type of cloud"
const voice = "guy who loves grilling and keeps mentioning it"

const wikiSearch = tool(
    async ({search_query}) => {
        const searchParams = new URLSearchParams({
            q: search_query,
            limit: 1,
    })
        const url = `${searchUrl}?${searchParams.toString()}`
        const searchResult = await fetch(url, {
            method: 'GET',
            headers: headers,
        })
        const searchJson = await searchResult.json();
        const pageKey = searchJson.pages[0]['key'];
        const pageUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${pageKey}`;
        const page = await fetch(pageUrl, {
            method: "GET",
            headers: headers,
        })
        const pageJson = await page.json();
        const pageExtract = pageJson['extract']
        return pageExtract
    },
    {
        name: "wiki_search",
        description: "Get an excerpt of a Wikipedia page",
        schema: z.object({
            search_query: z.string().describe("The search term for the Wikipedia page"),
        }),
    }
)

const llm = new ChatGoogle({
  apiKey: GOOGLE_API_KEY,
  model: MODEL,
}).bindTools([wikiSearch])

const messages = [
    new HumanMessage(`Give me a short summary from Wikipedia about ${topic}.
         Say it in the voice of: [ ${voice} ] while keeping everything (formatting, wording) 
         similar to the Wikipedia summary so I know you actually looked at it.`)];

const response1 = await llm.invoke(messages);
messages.push(response1);

//console.log("Response 1: \n", response1.content);
console.log("Tool calls: \n", response1.tool_calls);

if (response1.tool_calls.length > 0) {
    for (const toolCall of response1.tool_calls) {
        if (toolCall.name === "wiki_search") {
            const result = await wikiSearch.invoke(toolCall)
            console.log(result);
            messages.push(result);
        }
    }
}

const response2 = await llm.invoke(messages);

console.log("Response: \n", response2.text);