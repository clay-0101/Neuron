import contextModel from "../models/context.model.js";

export async function upsertContext(context , userId){

    return await contextModel.findOneAndUpdate(
        { user : userId },
        { context },
        { upsert : true , new : true}
    )
}


export async function getContextByUserId(userId){
    return await contextModel.findOne({ user : userId})
}