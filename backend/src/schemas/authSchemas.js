const { z } = require('zod');

const registerSchema = z.object({
    nameUser: z.string().trim().min(1).max(100),
    email: z.string().trim().toLowerCase().email().max(255),
    password: z.string().min(8).max(72)
}).strict();

const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1)
}).strict();

module.exports = { registerSchema, loginSchema };