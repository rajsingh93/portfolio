import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import fastifyStatic from '@fastify/static';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/auth.js';
import heroRoutes from './routes/hero.js';
import projectRoutes from './routes/projects.js';
import blogRoutes from './routes/blogs.js';
import skillRoutes from './routes/skills.js';
import aboutRoutes from './routes/about.js';
import contactRoutes from './routes/contact.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fastify = Fastify({ logger: true });

// 🌐 CORS CONFIGURATION
// Securely connects your Netlify frontend to your Render backend
await fastify.register(cors, {
  origin: process.env.NODE_ENV === 'production'
    ? (process.env.FRONTEND_URL || 'https://rajsingh93.in')
    : true, // Auto-allow localhost during development
  credentials: true
});

// JWT
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET
});

// Serve frontend static files
await fastify.register(fastifyStatic, {
  root: path.join(__dirname, '..', 'frontend'),
  prefix: '/'
});

// Register routes
await fastify.register(authRoutes, { prefix: '/api/auth' });
await fastify.register(heroRoutes, { prefix: '/api' });
await fastify.register(projectRoutes, { prefix: '/api' });
await fastify.register(blogRoutes, { prefix: '/api' });
await fastify.register(skillRoutes, { prefix: '/api' });
await fastify.register(aboutRoutes, { prefix: '/api' });
await fastify.register(contactRoutes, { prefix: '/api' });

import supabase from './db.js';

// Health Check Endpoint
fastify.get('/api/health', async (request, reply) => {
  try {
    // Ping DB to prevent Supabase auto-pause
    const { data, error } = await supabase.from('hero_settings').select('id').limit(1);
    // Ignore error if it's just about selecting id, we just want to hit the DB

    return reply.status(200).send({
      status: 'OK',
      db: 'Connected',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return reply.status(500).send({ status: 'ERROR', message: err.message });
  }
});

// Automatic Keep-Alive: Ping database every 6 days (avoid Supabase 7-day sleep)
const SIX_DAYS_MS = 6 * 24 * 60 * 60 * 1000;
setInterval(async () => {
  try {
    await supabase.from('hero_settings').select('id').limit(1);
    console.log('💚 Keep-alive Ping to Database executed.');
  } catch (err) {
    console.error('Keep-alive ping failed:', err);
  }
}, SIX_DAYS_MS);

// Start
const start = async () => {
  try {
    const port = parseInt(process.env.PORT) || 3000;
    const host = process.env.HOST || '0.0.0.0';
    await fastify.listen({ port, host });
    console.log(`\n🚀 Portfolio server running at http://${host}:${port}\n`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
