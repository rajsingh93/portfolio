import supabase from '../db.js';
import { verifyJWT } from '../middleware/auth.js';

export default async function aboutRoutes(fastify, options) {

  // GET /api/about (public)
  fastify.get('/about', async (request, reply) => {
    const { data, error } = await supabase
      .from('about_settings')
      .select('*')
      .limit(1)
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // PUT /api/about (protected)
  fastify.put('/about', { preHandler: [verifyJWT] }, async (request, reply) => {
    const updates = request.body;
    updates.updated_at = new Date().toISOString();

    const { data: existing } = await supabase
      .from('about_settings')
      .select('id')
      .limit(1)
      .single();

    if (!existing) return reply.status(404).send({ error: 'About settings not found' });

    const { data, error } = await supabase
      .from('about_settings')
      .update(updates)
      .eq('id', existing.id)
      .select()
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });
}
