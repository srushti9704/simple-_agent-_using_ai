
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import readline from "node:readline/promises";

dotenv.config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log("Shrushti's Chatbot");

// Calculator function
function calculator(a, b, operation) {
    if (operation === "add") {
        return a + b;
    } else if (operation === "sub") {
        return a - b;
    } else if (operation === "multiply") {
        return a * b;
    } else if (operation === "div") {
        return b === 0 ? "Cannot divide by zero" : a / b;
    } else {
        return "Invalid operation";
    }
}

// Function declaration
const tools = [
    {
        functionDeclarations: [
            {
                name: "calculator",
                description: "A calculator used to solve mathematical problems.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        a: {
                            type: "NUMBER",
                            description: "Enter the first number"
                        },
                        b: {
                            type: "NUMBER",
                            description: "Enter the second number"
                        },
                        operation: {
                            type: "STRING",
                            enum: ["add", "sub", "multiply", "div"],
                            description: "Mathematical operation"
                        }
                    },
                    required: ["a", "b", "operation"]
                }
            }
        ]
    }
];

async function agent() {
    while (true) {
        const shrushti = await rl.question("Shrushti: ");

        if (shrushti.trim().toLowerCase() === "disha") {
            console.log("Bot: Goodbye!");
            break;
        }

        try {
            const response = await ai.models.generateContent({
                model: "gemini-3.1-flash-lite",
                contents: shrushti,
                config: {
                    tools: tools
                }
            });

            const calls = response.functionCalls || [];

            if (calls.length > 0) {
                for (const call of calls) {
                    console.log("Agent selected:", call.name);

                    if (call.name === "calculator") {
                        const result = calculator(
                            call.args.a,
                            call.args.b,
                            call.args.operation
                        );

                        console.log("Result:", result);
                    }
                }
            } else {
                console.log("Bot:", response.text);
            }

        } catch (error) {
            console.error("Error:", error.message);
        }

        console.log();
    }

    rl.close();
}

agent();
