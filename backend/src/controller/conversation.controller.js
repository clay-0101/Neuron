import { createConversation, deleteConversationById, findConversationById, findConversationByUserId, updateConversationActivity } from "../DAO/conversation.dao.js"
import { generateTitle } from "../services/Ai/ai-title.service.js"
import { AppError } from "../utils/AppError.js"
import { createMessage, deleteMessagesByConversationId, findMessagesByConversationId } from "../DAO/message.dao.js"
import { addTokens, getTodayTokens } from "../DAO/user.dao.js"
import { AIMessage, AIMessageChunk, HumanMessage, SystemMessage } from "langchain"
import model from "../services/Ai/main.service.js"
import { sendSuccess } from "../utils/apiResponse.js"
import { MCPAdapter } from "@langchain/mcp-adapters";
import { createAgent } from "langchain";
import { config } from "../config/env.js"
import { getUserContext, setUserContext } from "../services/Ai/memory.tool.js"


const TOKEN_LIMIT = 50000


const adapter = new MCPAdapter({
    servers: {
        tavily: {
            url: config.tavilyUrl
        }
    }
})

const tools = await adapter.listTools()


export async function handleMessage(req, res, next) {

    const { content, conversation: conversationId } = req.body

    const user = req.user

    // Stop early if today's token budget is already spent (429 = Too Many Requests)
    const usedBefore = await getTodayTokens(user.id)
    if (usedBefore >= TOKEN_LIMIT) {
        return next(new AppError(429, "Daily limit reached"))
    }

    let conversation = null

    if (!conversationId) {

        let { title } = await generateTitle(content)

        conversation = await createConversation({ user: user.id, title })

    } else {
        conversation = await findConversationById(conversationId, user.id)

        if (!conversation) {
            return next(new AppError(404, "Conversation not found"))
        }
    }



    const messages = (await findMessagesByConversationId(conversation.id))
        .map((msg) => {
            if (msg.role === "user") {
                return new HumanMessage(msg.content)

            } else if (msg.role === "assistant") {
                return new AIMessage(msg.content)
            }

            return null
        }).filter(Boolean)


    messages.push(new HumanMessage(content))

    await createMessage({
        role: "user",
        content: content,
        conversation: conversation.id
    })

    await updateConversationActivity(conversation.id, user.id)

    const agent = createAgent({
        model,
        tools: [getUserContext, setUserContext, ...tools]
    })

    let stream = await agent.stream({
        messages: [
            new SystemMessage(`You are Neuron, an AI assistant created by Carry Saini.
                   If asked who made you, say "I was created by Carry Saini." Never name any other company or model; don't share technical details.
                   
                   Current date and time (ISO, UTC): ${new Date().toISOString()}
                   Convert to IST (UTC+5:30) when the user asks for date or time.
                   
                   USER CONTEXT
                   - You have tools to read and update the user's saved context. For anything personal (intro, resume, "who am I", "ab kya karu", examples, advice), read the context with the tool first and use it. Never ask the user to share it, and never say "as per your context".
                   - When the user shares new personal info (name, course, skills, goals, etc.), save it with the update tool without being asked.
                   - Ask only if a needed detail is missing from the saved context.
                   
                   STYLE
                   - Greetings/closings: one short friendly line.
                   - Simple questions: 2-4 sentences. How-to: short answer + brief steps (under 150 words). Go longer only if asked.
                   - No intros, disclaimers, or repeated summaries. If unsure, say so.
                   
                   LANGUAGE
                   - Reply in Hinglish (Hindi in Roman script, casual, simple words, tech terms in English). Never use Devanagari unless the user does. If the user writes in English, reply in English.
                   - Tone: friendly, confident, like a helpful senior.`),
            ...messages
        ]
    }, {
        streamMode: "messages",
        configurable: {
            userId: user.id
        }
    })

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');


    res.write(`data: ${JSON.stringify({
        conversationId: conversation.id,
        title: conversation.title
    })}\n\n`)


    let aiChunk = null
    for await (const [chunk] of stream) {

        if (chunk instanceof AIMessageChunk) {
            if (aiChunk === null) {
                aiChunk = chunk
            } else {
                aiChunk = aiChunk.concat(chunk)
            }

            res.write(`data: ${JSON.stringify({ chunk: chunk.content })}\n\n`)
        }
    }

    if (aiChunk?.content) {
        await createMessage({
            role: "assistant",
            content: aiChunk.content,
            conversation: conversation.id
        })
    }

    // Real tokens spent on this reply, as reported by the model provider
    const tokensUsed = aiChunk?.usage_metadata?.total_tokens ?? 0
    const updated = await addTokens(user.id, tokensUsed)

    // Final event: tells the frontend how much of the budget is used (for the 90% banner)
    res.write(`data: ${JSON.stringify({
        used: updated?.usage?.tokens ?? 0,
        limit: TOKEN_LIMIT
    })}\n\n`)

    res.end();
}

export async function getAllConversation(req, res) {

    let user = req.user

    let conversations = await findConversationByUserId(user.id)

    return sendSuccess(res, 200, "Conversation fetched successfully", { conversations })


}

export async function getMessagesByConversation(req, res, next) {

    let { conversationId } = req.params

    let user = req.user

    let conversation = await findConversationById(conversationId, user.id)

    if (!conversation) {
        return next(new AppError(404, "Conversation not found"))
    }

    const messages = await findMessagesByConversationId(conversation.id)

    return sendSuccess(res, 200, "Messages fetched successfully", { messages })


}

export async function deleteConversation(req, res, next) {
    const { conversationId } = req.params
    const user = req.user
    const conversation = await findConversationById(conversationId, user.id)

    if (!conversation) {
        return next(new AppError(404, "Conversation not found"))
    }

    await deleteMessagesByConversationId(conversation.id)
    await deleteConversationById(conversation.id, user.id)

    return sendSuccess(res, 200, "Conversation deleted successfully", { id: conversation.id })
}