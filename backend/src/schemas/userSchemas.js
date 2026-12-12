const { z } = require('zod');

const updateUserSchema = z.object({
    nameUser: z.string().trim().min(1).max(100),
    email: z.string().trim().toLowerCase().email().max(255)
}).strict();

module.exports = { updateUserSchema };