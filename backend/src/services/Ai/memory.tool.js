import * as z from "zod"
import { upsertContext, getContextByUserId } from "../../DAO/context.dao.js"
import { context, tool } from "langchain"


export const getUserContext = tool(
    async ( _state , config) => {
        
        const {userId}  = config.configurable
        const context = await getContextByUserId( userId )
        return context.context
    },
    {
        name : "getUserContext",
        description : "Use this to get the current user context",
        schema : z.object({})
    }
)


export const setUserContext = tool(
    async ({ context }, config) =>{

        const {userId}  = config.configurable
        const updatedContext = await upsertContext(context , userId)
        return updatedContext.context
    },
    {
        name : "setUserContext",
        description : `
        Use this to create or update the current user context.
        user this tool:
        - When you know something new about the user that will last long for days/weeks/months/years.
        - Wehn you want to persist user-specific information across sessions.
        - When you need to maintain stateful information about the user over time
        `,
        schema : z.object({
            context : z.string()
        })
    }
)