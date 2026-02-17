import z from "zod"


export const RegistrationScheme = z.object({
    email : z.email(),
    username : z.string(),
    password : z.string().min(8),
    name : z.string(),
    image : z.string().optional()
})