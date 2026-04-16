import supabase from '../db.js';
import { verifyJWT } from '../middleware/auth.js';

export default async function contactRoutes(fastify, options) {

  // POST /api/contact (public)
  fastify.post('/contact', async (request, reply) => {
    const { name, email, subject, message } = request.body || {};

    if (!name || !email || !message) {
      return reply.status(400).send({ error: 'Name, email, and message are required' });
    }

    const { data, error } = await supabase
      .from('contact_messages')
      .insert({ name, email, subject, message })
      .select()
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return reply.status(201).send({ success: true, message: 'Message sent successfully' });
  });

  // GET /api/contact/messages (protected)
  fastify.get('/contact/messages', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // PUT /api/contact/:id/read (protected)
  fastify.put('/contact/:id/read', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { data, error } = await supabase
      .from('contact_messages')
      .update({ is_read: true })
      .eq('id', request.params.id)
      .select()
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // DELETE /api/contact/:id (protected)
  fastify.delete('/contact/:id', { preHandler: [verifyJWT] }, async (request, reply) => {
    const { error } = await supabase
      .from('contact_messages')
      .delete()
      .eq('id', request.params.id);

    if (error) return reply.status(500).send({ error: error.message });
    return { success: true };
  });
}
