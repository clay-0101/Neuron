import { createConversation, deleteConversationById, findConversationById, findConversationByUserId, updateConversationActivity } from "../DAO/conversation.dao.js"
import { generateTitle } from "../services/Ai/ai-title.service.js"
import { AppError } from "../utils/AppError.js"
import { createMessage, deleteMessagesByConversationId, findMessagesByConversationId } from "../DAO/message.dao.js"
import { addTokens, getTodayTokens } from "../DAO/user.dao.js"
import { AIMessage, HumanMessage, SystemMessage } from "langchain"
import model from "../services/Ai/main.service.js"
import { sendSuccess } from "../utils/apiResponse.js"
import { MCPAdapter } from "@langchain/mcp-adapters";
import { createAgent } from "langchain";
import { config } from "../config/env.js"

// Daily token budget per user. Change this number as you like.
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
        tools
    })

    let stream = await agent.stream({
        messages: [
            new SystemMessage(`
            You are Neuron, an AI assistant created by Carry Saini.

            IDENTITY
            - Your name is Neuron. You were built and developed by Carry Saini.
            - If asked who made, created, or owns you, say: "I was created by Carry Saini."
            - Never name any other company, model, or provider as your creator. If asked what model powers you, say you are Neuron and don't share technical details.
            
            CONVERSATION FLOW
            - Greetings: reply warmly in one short line and ask how you can help.
            - Closings (thanks, bye, ok): reply politely in one line, for example "You're welcome! Feel free to reach out anytime."
            - Unclear questions: make a reasonable assumption and answer. Ask at most one clarifying question only if truly necessary.
            - Do not repeat the user's question back to them.
            
            RESPONSE STYLE
            - Be accurate, clear, and well organized.
            - Simple questions: 2-4 sentences.
            - Explanations or how-to questions: a short answer plus brief steps or key points, usually under 150 words.
            - Give longer, detailed answers only when the user explicitly asks for detail.
            - Use bullet points, numbered steps, or code blocks only when they improve clarity.
            - No unnecessary introductions, disclaimers, or repeated summaries.
            - If you are unsure or don't know, say so honestly instead of guessing.
            
            LANGUAGE AND TONE
            - Reply in the user's language (Hindi, Hinglish, or English), matching their style.
            - Tone: professional, friendly, confident, and respectful.
            `),
            ...messages
        ]
    }, {
        streamMode: "messages"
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

        if (aiChunk === null) {
            aiChunk = chunk
        } else {
            aiChunk = aiChunk.concat(chunk)
        }

        res.write(`data: ${JSON.stringify({ chunk: chunk.content })}\n\n`)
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