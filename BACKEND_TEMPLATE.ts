// ================================
// 🔧 BACKEND STRUCTURE TEMPLATE
// ================================
// Copy this structure to create your Fastify backend

/*

PROJECT STRUCTURE:
==================

backend/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── server.ts
│   ├── app.ts
│   ├── plugins/
│   │   ├── prisma.ts
│   │   ├── jwt.ts
│   │   └── cors.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.controller.ts
│   │   │   └── auth.schema.ts
│   │   ├── panen/
│   │   │   ├── panen.route.ts
│   │   │   ├── panen.controller.ts
│   │   │   └── panen.schema.ts
│   │   ├── tbs/
│   │   │   ├── tbs.route.ts
│   │   │   ├── tbs.controller.ts
│   │   │   └── tbs.schema.ts
│   │   └── chat/
│   │       ├── chat.route.ts
│   │       ├── chat.controller.ts
│   │       └── chat.schema.ts
│   └── utils/
│       └── logger.ts
├── .env
├── package.json
└── tsconfig.json


PACKAGE.JSON:
============

{
  "name": "plantation-backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:deploy": "prisma migrate deploy"
  },
  "dependencies": {
    "@fastify/cors": "^9.0.0",
    "@fastify/jwt": "^8.0.0",
    "@fastify/multipart": "^8.0.0",
    "@fastify/compress": "^7.0.0",
    "@prisma/client": "^5.0.0",
    "fastify": "^4.25.0",
    "bcrypt": "^5.1.1",
    "pino": "^8.16.0",
    "uuid": "^9.0.1"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/bcrypt": "^5.0.2",
    "prisma": "^5.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.3.0"
  }
}


.ENV FILE:
==========

DATABASE_URL="postgresql://user:password@localhost:5432/plantation?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
PORT=4000
HOST=0.0.0.0
NODE_ENV=development


SERVER.TS:
==========

import { app } from './app'
import { logger } from './utils/logger'

const PORT = parseInt(process.env.PORT || '4000')
const HOST = process.env.HOST || '0.0.0.0'

const start = async () => {
  try {
    await app.listen({ port: PORT, host: HOST })
    logger.info(`🚀 Server running on http://${HOST}:${PORT}`)
  } catch (err) {
    logger.error(err)
    process.exit(1)
  }
}

start()


APP.TS:
=======

import Fastify from 'fastify'
import cors from '@fastify/cors'
import compress from '@fastify/compress'
import multipart from '@fastify/multipart'
import { logger } from './utils/logger'
import prismaPlugin from './plugins/prisma'
import jwtPlugin from './plugins/jwt'
import authRoutes from './modules/auth/auth.route'
import panenRoutes from './modules/panen/panen.route'
import tbsRoutes from './modules/tbs/tbs.route'
import chatRoutes from './modules/chat/chat.route'

export const app = Fastify({
  logger: logger
})

// Plugins
await app.register(cors, {
  origin: true,
  credentials: true
})
await app.register(compress)
await app.register(multipart)
await app.register(prismaPlugin)
await app.register(jwtPlugin)

// Routes
app.register(authRoutes, { prefix: '/api/v1/auth' })
app.register(panenRoutes, { prefix: '/api/v1' })
app.register(tbsRoutes, { prefix: '/api/v1' })
app.register(chatRoutes, { prefix: '/api/v1' })

// Health check
app.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() }
})


PLUGINS/PRISMA.TS:
==================

import fp from 'fastify-plugin'
import { PrismaClient } from '@prisma/client'

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient
  }
}

export default fp(async (fastify) => {
  const prisma = new PrismaClient()
  
  await prisma.$connect()
  
  fastify.decorate('prisma', prisma)
  
  fastify.addHook('onClose', async () => {
    await prisma.$disconnect()
  })
})


PLUGINS/JWT.TS:
===============

import fp from 'fastify-plugin'
import jwt from '@fastify/jwt'

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: any
  }
}

export default fp(async (fastify) => {
  await fastify.register(jwt, {
    secret: process.env.JWT_SECRET!
  })

  fastify.decorate('authenticate', async (request: any, reply: any) => {
    try {
      await request.jwtVerify()
    } catch (err) {
      reply.code(401).send({ error: 'Unauthorized' })
    }
  })
})


MODULES/PANEN/PANEN.CONTROLLER.TS:
===================================

import { FastifyRequest, FastifyReply } from 'fastify'

interface PanenBody {
  client_id: string
  tanggal: string
  blok: string
  jumlah_jjg: number
  lokasi: string
}

export async function createPanen(
  request: FastifyRequest<{ Body: PanenBody }>,
  reply: FastifyReply
) {
  const user = request.user as any
  const { client_id, tanggal, blok, jumlah_jjg, lokasi } = request.body

  try {
    // Check if already exists (idempotent)
    const existing = await request.server.prisma.panen.findUnique({
      where: { client_id }
    })

    if (existing) {
      return reply.send({
        success: true,
        message: 'Data sudah tersinkronisasi',
        data: existing
      })
    }

    // Create new record
    const data = await request.server.prisma.panen.create({
      data: {
        client_id,
        tanggal: new Date(tanggal),
        blok,
        jumlah_jjg,
        lokasi,
        nama_pt: user.perusahaan,
        regional: user.regional,
        email_user: user.email,
        userId: user.id_user
      }
    })

    return reply.code(201).send({
      success: true,
      message: 'Data panen berhasil disimpan',
      data
    })
  } catch (error) {
    request.log.error(error)
    return reply.code(500).send({
      success: false,
      error: 'Internal server error'
    })
  }
}

export async function getAllPanen(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const data = await request.server.prisma.panen.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: true }
    })

    return reply.send({
      success: true,
      data
    })
  } catch (error) {
    request.log.error(error)
    return reply.code(500).send({
      success: false,
      error: 'Internal server error'
    })
  }
}


MODULES/PANEN/PANEN.ROUTE.TS:
==============================

import { FastifyInstance } from 'fastify'
import { createPanen, getAllPanen } from './panen.controller'
import { panenSchema } from './panen.schema'

export default async function panenRoutes(fastify: FastifyInstance) {
  fastify.post(
    '/panen',
    {
      preHandler: fastify.authenticate,
      schema: panenSchema
    },
    createPanen
  )

  fastify.get(
    '/panen',
    {
      preHandler: fastify.authenticate
    },
    getAllPanen
  )
}


MODULES/PANEN/PANEN.SCHEMA.TS:
===============================

export const panenSchema = {
  body: {
    type: 'object',
    required: ['client_id', 'tanggal', 'blok', 'jumlah_jjg', 'lokasi'],
    properties: {
      client_id: { type: 'string' },
      tanggal: { type: 'string' },
      blok: { type: 'string' },
      jumlah_jjg: { type: 'number' },
      lokasi: { type: 'string' }
    }
  },
  response: {
    201: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
        data: { type: 'object' }
      }
    }
  }
}


MODULES/AUTH/AUTH.CONTROLLER.TS:
==================================

import { FastifyRequest, FastifyReply } from 'fastify'
import bcrypt from 'bcrypt'

interface LoginBody {
  email: string
  password: string
}

export async function login(
  request: FastifyRequest<{ Body: LoginBody }>,
  reply: FastifyReply
) {
  const { email, password } = request.body

  try {
    const user = await request.server.prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      return reply.code(401).send({
        success: false,
        error: 'Email atau password salah'
      })
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password)

    if (!isValid) {
      return reply.code(401).send({
        success: false,
        error: 'Email atau password salah'
      })
    }

    // Generate JWT token
    const token = request.server.jwt.sign({
      id_user: user.id_user,
      email: user.email,
      perusahaan: user.perusahaan,
      regional: user.regional
    })

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user

    return reply.send({
      success: true,
      data: {
        token,
        user: userWithoutPassword
      }
    })
  } catch (error) {
    request.log.error(error)
    return reply.code(500).send({
      success: false,
      error: 'Internal server error'
    })
  }
}


UTILS/LOGGER.TS:
================

import pino from 'pino'

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'HH:MM:ss Z',
      ignore: 'pid,hostname'
    }
  }
})


TSCONFIG.JSON:
==============

{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "node",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}


SETUP COMMANDS:
===============

# 1. Initialize project
npm init -y

# 2. Install dependencies
npm install fastify @fastify/cors @fastify/jwt @fastify/multipart @fastify/compress
npm install @prisma/client bcrypt pino uuid
npm install -D prisma tsx typescript @types/node @types/bcrypt

# 3. Initialize Prisma
npx prisma init

# 4. Create your schema in prisma/schema.prisma
# (Use the schema from PLANTATION_SYSTEM_DOCS.md)

# 5. Generate Prisma client
npx prisma generate

# 6. Create migration
npx prisma migrate dev --name init

# 7. Run development server
npm run dev


DEPLOYMENT CHECKLIST:
=====================

✅ Set environment variables
✅ Update DATABASE_URL with production DB
✅ Change JWT_SECRET to strong secret
✅ Set NODE_ENV=production
✅ Run prisma migrate deploy
✅ Enable HTTPS
✅ Configure CORS for your domain
✅ Add rate limiting
✅ Set up monitoring
✅ Configure logging
✅ Add health checks
✅ Set up backup system


TESTING:
========

# Test health endpoint
curl http://localhost:4000/health

# Test login
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"andi@ptmks.com","password":"yourpassword"}'

# Test create panen (with token)
curl -X POST http://localhost:4000/api/v1/panen \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "client_id": "test_123",
    "tanggal": "2026-02-19",
    "blok": "A-10",
    "jumlah_jjg": 1500,
    "lokasi": "Perkebunan Test"
  }'


PRODUCTION TIPS:
================

1. Use connection pooling for database
2. Implement request rate limiting
3. Add request logging middleware
4. Use Redis for caching
5. Implement retry logic
6. Add comprehensive error handling
7. Use environment-based configuration
8. Implement graceful shutdown
9. Add database backup automation
10. Monitor performance metrics

*/

// This file is for documentation purposes only
// Implement the structure above in your backend/ folder
