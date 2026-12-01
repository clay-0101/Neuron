import {ChatGroq}  from "@langchain/groq"
import { config } from "../../config/env.js"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import { ChatOpenAI} from "@langchain/openai"

// const model = new ChatGroq({
//     model : "openai/gpt-oss-120b",
//     apiKey : config.groqApiKey
// })

const model = new ChatOpenAI({
    model : "command-a-plus-05-2026",
    apiKey : config.cohereApiKey,
    configuration : {
        baseURL : "https://api.cohere.ai/compatibility/v1"
    }
})

// let model = new ChatGoogleGenerativeAI({
//     model : "gemini-2.5-flash",
//     apiKey : config.geminiApiKey
// })

// const model = gemini.withFallbacks({ fallbacks : [groq]})

export default model