import supabase from '../db.js';
import { verifyJWT } from '../middleware/auth.js';

export default async function projectRoutes(fastify, options) {

  // GET /api/projects (public)
  fastify.get('/projects', async (request, reply) => {
    const { limit, category, order } = request.query;

    let query = supabase.from('projects').select('*');

    if (category) query = query.eq('category', category);
    query = query.order('order_index', { ascending: order !== 'desc' });
    if (limit) query = query.limit(parseInt(limit));

    const { data, error } = await query;
    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // GET /api/projects/:id (public)
  fastify.get('/projects/:id', async (request, reply) => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', request.params.id)
      .single();

    if (error) return reply.status(404).send({ error: 'Project not found' });
    return data;
  });

  // POST /api/projects (protected)
  fastify.post('/projects', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { title, description, category, tech_tags, live_url, github_url, order_index } = request.body;

    if (!title || !description) {
      return reply.status(400).send({ error: 'Title and description are required' });
    }

    const { data, error } = await supabase
      .from('projects')
      .insert({ title, description, category, tech_tags, live_url, github_url, order_index })
      .select()
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return reply.status(201).send(data);
  });

  // PUT /api/projects/:id (protected)
  fastify.put('/projects/:id', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { data, error } = await supabase
      .from('projects')
      .update(request.body)
      .eq('id', request.params.id)
      .select()
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // DELETE /api/projects/:id (protected)
  fastify.delete('/projects/:id', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', request.params.id);

    if (error) return reply.status(500).send({ error: error.message });
    return { success: true };
  });
}
