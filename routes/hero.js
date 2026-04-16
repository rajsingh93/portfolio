import supabase from '../db.js';
import { verifyJWT } from '../middleware/auth.js';

export default async function heroRoutes(fastify, options) {

  // GET /api/hero (public) — returns hero settings with LIVE counts from DB
  fastify.get('/hero', async (request, reply) => {
    const { data, error } = await supabase
      .from('hero_settings')
      .select('*')
      .limit(1)
      .single();

    if (error) return reply.status(500).send({ error: error.message });

    // Get real counts from database
    const [projectsRes, blogsRes, skillsRes] = await Promise.all([
      supabase.from('projects').select('id', { count: 'exact', head: true }),
      supabase.from('blogs').select('id', { count: 'exact', head: true }).eq('published', true),
      supabase.from('skills').select('id', { count: 'exact', head: true })
    ]);

    // Override stat_projects, stat_blogs, stat_skills with real counts
    // Only stat_years stays manual from the hero_settings table
    data.stat_projects = projectsRes.count || 0;
    data.stat_blogs = blogsRes.count || 0;
    data.stat_skills = skillsRes.count || 0;

    return data;
  });

  // PUT /api/hero (protected)
  fastify.put('/hero', { preHandler: [verifyJWT] }, async (request, reply) => {
    const updates = request.body;
    updates.updated_at = new Date().toISOString();

    const { data: existing } = await supabase
      .from('hero_settings')
      .select('id')
      .limit(1)
      .single();

    if (!existing) return reply.status(404).send({ error: 'Hero settings not found' });

    const { data, error } = await supabase
      .from('hero_settings')
      .update(updates)
      .eq('id', existing.id)
      .select()
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });
}
