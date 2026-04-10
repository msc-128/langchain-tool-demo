import { ChatGoogle } from "@langchain/google";
import { tool, HumanMessage } from "langchain";
import * as dotenv from "dotenv";
import * as z from "zod";

dotenv.config();

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const MODEL = process.env.MODEL;

const multiply = tool(
    ({a, b}) => {return a * b},
    {
        name: "multiply",
        description: "Multiply two numbers together",
        schema: z.object({
            a: z.number().describe("The first number to multiply"),
            b: z.number().describe("The second number to multiply"),
        }),
    }
)

const llm = new ChatGoogle({
  apiKey: GOOGLE_API_KEY,
  model: MODEL,
}).bindTools([multiply])

const n1 = Math.floor(Math.random() * (500));
const n2 = Math.floor(Math.random() * (500));

console.log('Numbers: %i, %i', n1, n2)

const messages = [new HumanMessage('What is ' + n1 + ' multiplied by ' + n2 + "?")];

const response1 = await llm.invoke(messages);
messages.push(response1);

console.log("Response 1: \n", response1.content);
console.log("Tool calls: \n", response1.tool_calls);

if (response1.tool_calls.length > 0) {
    for (const toolCall of response1.tool_calls) {
        if (toolCall.name === "multiply") {
            const result = await multiply.invoke(toolCall)
            messages.push(result)
        }
    }
}

const response2 = await llm.invoke(messages);

console.log("Response 2: \n", response2.text);