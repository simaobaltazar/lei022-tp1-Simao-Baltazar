const express = require('express');
const cors = require('cors');
const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(cors({ origin: 'http://localhost:5173'}));
const { ItemNotFoundException } = require('./src/exceptions/ItemNotFoundException');
const { ConflictException } = require('./src/exceptions/ConflictException');
const { sendWebhook } = require('./src/grpc/webhookClient');
const { PrismaClient} = require('@prisma/client');
const { errorHandler} = require('./src/middleware/errorHandler')
const { validate } = require('./src/middleware/validate');
const { createServiceSchema, idParamSchema, updateServiceSchema } = require('./src/schemas/serviceSchemas');
const { updateUserSchema } = require('./src/schemas/userSchemas');
const { registerSchema, loginSchema } = require('./src/schemas/authSchemas');
const { UnauthorizedException } = require('./src/exceptions/UnauthorizedException');
const { ForbiddenException } = require('./src/exceptions/ForbiddenException');
const { auth, adminOnly } = require('./src/middleware/auth');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');

for (const name of ['JWT_SECRET', 'DATABASE_URL']) {
  if (!process.env[name]) {
    console.error(`Falta a variável de ambiente ${name}. Veja o .env.example.`);
    process.exit(1);
  }
}

const PORT = 3000;

const prisma = new PrismaClient({ omit: { user: { passwordHash: true } } });

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { status: 429, title: 'Too Many Requests', detail: 'Demasiadas tentativas. Tente mais tarde.' }
});

app.post('/api/auth/register', validate(registerSchema), async (req, res) => {
    const { nameUser, email, password } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        throw new ConflictException('A user with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: { nameUser, email, passwordHash }
    });

    res.status(201).json(user);
});

app.post('/api/auth/login', loginLimiter, validate(loginSchema), async (req, res) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
        where: { email },
        omit: { passwordHash: false }
    });

    const passwordOk = user && await bcrypt.compare(password, user.passwordHash);
    if (!passwordOk) {
        throw new UnauthorizedException('Credenciais inválidas');
    }

    const token = jwt.sign(
        { sub: String(user.id), role: user.role },
        process.env.JWT_SECRET,
        { algorithm: 'HS256', expiresIn: '1h' }
    );

    res.status(200).json({
        token,
        user: { id: user.id, nameUser: user.nameUser, email: user.email, role: user.role }
    });
});

app.use('/api', auth);

function ownerFilter(req) {
    return req.user.role === 'ADMIN' ? {} : { userId: req.user.id };
}

function checkSelfOrAdmin(req, id) {
    if (req.user.role !== 'ADMIN' && req.user.id !== id) {
        throw new ForbiddenException();
    }
}

app.get('/api/serviceManager', async (req, res)=> {

    const nameFilter = req.query.name;

   const services = await prisma.service.findMany({
        where: {
            ...ownerFilter(req),
            ...(nameFilter ? { nameService: { equals: nameFilter, mode: 'insensitive' } } : {})
        },
        orderBy: {id: 'asc'}
   });
    
    res.status(200).json(services);
})

app.get('/api/users', adminOnly, async (req, res)=> {
    const users = await prisma.user.findMany({
        orderBy: {id: 'asc'}
   });
    
    res.status(200).json(users);
})

app.get('/api/serviceManager/:id', validate(idParamSchema, 'params'),async (req, res) => {
    const id = Number(req.params.id);

    const service = await prisma.service.findFirst({ where: { id, ...ownerFilter(req) } });

    if(!service){
        throw new ItemNotFoundException();
    }
    res.status(200).json(service);
})

app.get('/api/users/:id', validate(idParamSchema, 'params'),async (req, res) => {
    const id = Number(req.params.id);
    checkSelfOrAdmin(req, id);

    const user = await prisma.user.findUnique({
        where: {id},
        include: {services: {orderBy: {id: 'asc'}}}
     });

    if(!user){
        throw new ItemNotFoundException();
    }

    res.status(200).json(user);
})

app.post('/api/serviceManager', validate(createServiceSchema), async (req, res) => { 
    const {nameService, type} = req.body;
    const userId = req.user.id;

    const existingService = await prisma.service.findFirst({
        where:{userId, nameService:{ equals: nameService, mode: 'insensitive'}}
    });

    if(existingService){
        throw new ConflictException("A service with this name already exists");
    }

    const newService = await prisma.service.create({
        data: {nameService, type, userId}
    });

    res.set('Location', `/api/serviceManager/${newService.id}`);

    sendWebhook('service.created', newService);

    res.status(201).json(newService);
})

app.put('/api/serviceManager/:id', validate(idParamSchema, 'params'), validate(updateServiceSchema), async (req, res) => {
    const {nameService, type} = req.body;
    const id = Number(req.params.id);

    const service = await prisma.service.findFirst({ where: { id, ...ownerFilter(req) } });

    if(!service){
        throw new ItemNotFoundException();
    }

    const existingService = await prisma.service.findFirst({
        where: {
            userId: service.userId,
            nameService: { equals: nameService, mode: "insensitive"},
            NOT: {id}
        }
    });


    if(existingService){
        throw new ConflictException("A service with this name already exists");
    }

    const updatedService = await prisma.service.update({
        where: {id},
        data: {nameService, type}
    });

    sendWebhook('service.updated', updatedService);


    res.status(200).json(updatedService);
})

app.put('/api/users/:id', validate(idParamSchema, 'params'), validate(updateUserSchema), async (req,res) => {
    const id = req.params.id;
    const {nameUser, email} = req.body;
    checkSelfOrAdmin(req, id);

    const user = await prisma.user.findUnique( {where: {id} });

    if(!user){
        throw new ItemNotFoundException();
    }

    const emailInUse = await prisma.user.findFirst({ where: {email, NOT: {id}}});
    
    if(emailInUse){
        throw new ConflictException('A user with this email already exists');
    }

    const updatedUser = await prisma.user.update({where: {id},
                                                data: {nameUser, email}
    });
    res.status(200).json(updatedUser);
});

app.delete('/api/serviceManager/:id', validate(idParamSchema, 'params') ,async (req, res) => {
    const id = Number(req.params.id);
    
    const service = await prisma.service.findFirst({ where: { id, ...ownerFilter(req) } });

    if(!service){
        throw new ItemNotFoundException();
    }

    const removedService = await prisma.service.delete({where:{id}});

    sendWebhook('service.deleted', removedService);

    res.status(204).send();
})

app.delete('/api/users/:id', validate(idParamSchema, 'params') ,async (req,res) => {
        const id = Number(req.params.id);
        checkSelfOrAdmin(req, id);

        const user = await prisma.user.findUnique({where: {id}});

        if(!user){
            throw new ItemNotFoundException();
        }

        const serviceCount = await prisma.service.count({where: {userId: id}});

        if(serviceCount > 0){
            throw new ConflictException("The user still has services and cannot be deleted")
        }

        await prisma.user.delete({where: {id}});

        res.status(204).send();
});

app.use((req,res) => {
    res.set('Content-Type', 'application/problem+json');
    res.status(404).json({ status: 404, title: 'Not found', detail: `Route ${req.method} ${req.path} not found`});
});

app.use(errorHandler);

app.listen(PORT, () => {
    console.log('API a executar em http://localhost:' + PORT);
});