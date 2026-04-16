import supabase from '../db.js';
import { verifyJWT } from '../middleware/auth.js';

export default async function blogRoutes(fastify, options) {

  // GET /api/blogs (public)
  fastify.get('/blogs', async (request, reply) => {
    const { limit, published, category } = request.query;

    let query = supabase.from('blogs').select('*');

    if (published === 'true') query = query.eq('published', true);
    if (category) query = query.eq('category', category);
    query = query.order('created_at', { ascending: false });
    if (limit) query = query.limit(parseInt(limit));

    const { data, error } = await query;
    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // GET /api/blogs/:id (public)
  fastify.get('/blogs/:id', async (request, reply) => {
    const { data, error } = await supabase
      .from('blogs')
      .select('*')
      .eq('id', request.params.id)
      .single();

    if (error) return reply.status(404).send({ error: 'Blog not found' });
    return data;
  });

  // POST /api/blogs (protected)
  fastify.post('/blogs', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { title, content, category, read_time, published } = request.body;

    if (!title || !content) {
      return reply.status(400).send({ error: 'Title and content are required' });
    }

    const { data, error } = await supabase
      .from('blogs')
      .insert({ title, content, category, read_time, published })
      .select()
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return reply.status(201).send(data);
  });

  // PUT /api/blogs/:id (protected)
  fastify.put('/blogs/:id', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { data, error } = await supabase
      .from('blogs')
      .update(request.body)
      .eq('id', request.params.id)
      .select()
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // DELETE /api/blogs/:id (protected)
  fastify.delete('/blogs/:id', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { error } = await supabase
      .from('blogs')
      .delete()
      .eq('id', request.params.id);

    if (error) return reply.status(500).send({ error: error.message });
    return { success: true };
  });
}
