import supabase from '../db.js';
import bcrypt from 'bcryptjs';
import { verifyJWT } from '../middleware/auth.js';

export default async function authRoutes(fastify, options) {

  // POST /api/auth/login
  fastify.post('/login', async (request, reply) => {
    const { email, password } = request.body || {};

    if (!email || !password) {
      return reply.status(400).send({ error: 'Email and password are required' });
    }

    const { data: users, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email)
      .limit(1);

    if (error || !users || users.length === 0) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    const user = users[0];
    const valid = await bcrypt.compare(password, user.password_hash);

    if (!valid) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    const token = fastify.jwt.sign(
      { id: user.id, email: user.email },
      { expiresIn: '7d' }
    );

    return { token, user: { id: user.id, email: user.email } };
  });

  // GET /api/auth/verify
  fastify.get('/verify', { preHandler: [verifyJWT] }, async (request, reply) => {
    return { valid: true, user: request.user };
  });
}
