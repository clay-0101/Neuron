import { createConversation, deleteConversationById, findConversationById, findConversationByUserId, updateConversationActivity } from "../DAO/conversation.dao.js"
import { generateTitle } from "../services/Ai/ai-title.service.js"
import { AppError } from "../utils/AppError.js"
import { createMessage, deleteMessagesByConversationId, findMessagesByConversationId } from "../DAO/message.dao.js"
import { AIMessage, HumanMessage } from "langchain"
import model from "../services/Ai/main.service.js"
import { sendSuccess } from "../utils/apiResponse.js"

export async function handleMessage(req , res , next) {
    
    const {content , conversation : conversationId} = req.body

    const user = req.user

    let conversation = null

    if(!conversationId){

        let {title} = await generateTitle(content)
        
        conversation = await createConversation({user: user.id , title})

    }else{
        conversation = await findConversationById(conversationId , user.id)

        if(!conversation){
            return next(new AppError(404, "Conversation not found"))
        }
    }

   

    const messages = (await findMessagesByConversationId(conversation.id))
    .map((msg) => {
        if(msg.role === "user"){
            return new HumanMessage(msg.content)

        }else if(msg.role === "assistant"){
            return new AIMessage(msg.content)
        }

        return null
    }).filter(Boolean)


    messages.push(new HumanMessage(content))

    await createMessage({
        role : "user",
        content : content ,
        conversation : conversation.id
    })
    await updateConversationActivity(conversation.id, user.id)

    let stream = await model.stream(messages)

    res.setHeader('Content-Type' , 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');


    res.write(`data: ${JSON.stringify({
        conversationId : conversation.id,
        title  : conversation.title
    })}\n\n`)

    let aiChunk = null
    for await (const chunk of stream){
       
        if(aiChunk === null) {
            aiChunk = chunk
        }else{
            aiChunk = aiChunk.concat(chunk)
        }

        res.write(`data: ${JSON.stringify({chunk : chunk.content})}\n\n`)
    }

    if (aiChunk?.content) {
        await createMessage({
            role : "assistant",
            content : aiChunk.content,
            conversation : conversation.id
        })
    }

    res.end();
}

export async function getAllConversation(req, res ) {

    let user = req.user
    
    let conversations = await findConversationByUserId(user.id)

    return sendSuccess(res , 200 , "Conversation fetched successfully", {conversations})


}

export async function getMessagesByConversation(req, res, next){
    
    let {conversationId}  = req.params

    let user = req.user

    let conversation  = await findConversationById(conversationId , user.id)

    if(!conversation) {
        return next(new AppError(404 , "Conversation not found"))
    }

    const messages = await findMessagesByConversationId(conversation.id)

    return sendSuccess(res , 200 , "Messages fetched successfully", { messages })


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