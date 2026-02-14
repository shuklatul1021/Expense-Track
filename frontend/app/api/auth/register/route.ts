import { RegistrationScheme } from "@/types/scheme";
import { NextRequest, NextResponse } from "next/server";



export async function POST(req : NextRequest){
    try{
        const { success , data } = RegistrationScheme.safeParse(await req.json());
        if(!success){
            return NextResponse.json({ message : "Write Credential Correctly"})
        }


    }catch(e){
        return NextResponse.json({ message : "Internal Server Eroror"} , { status : 500 })
    }
}