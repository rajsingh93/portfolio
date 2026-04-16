import supabase from '../db.js';
import { verifyJWT } from '../middleware/auth.js';

export default async function skillRoutes(fastify, options) {

  // GET /api/skills (public)
  fastify.get('/skills', async (request, reply) => {
    const { category } = request.query;

    let query = supabase.from('skills').select('*');
    if (category) query = query.eq('category', category);
    query = query.order('order_index', { ascending: true });

    const { data, error } = await query;
    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // POST /api/skills (protected)
  fastify.post('/skills', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { name, category, level, order_index } = request.body;

    if (!name) {
      return reply.status(400).send({ error: 'Name is required' });
    }

    const { data, error } = await supabase
      .from('skills')
      .insert({ name, category, level, order_index })
      .select()
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return reply.status(201).send(data);
  });

  // PUT /api/skills/:id (protected)
  fastify.put('/skills/:id', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { data, error } = await supabase
      .from('skills')
      .update(request.body)
      .eq('id', request.params.id)
      .select()
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // DELETE /api/skills/:id (protected)
  fastify.delete('/skills/:id', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { error } = await supabase
      .from('skills')
      .delete()
      .eq('id', request.params.id);

    if (error) return reply.status(500).send({ error: error.message });
    return { success: true };
  });
}
