import getDb from '@/lib/db';

// GET stats for dashboard
export async function GET() {
  try {
    const db = getDb();

    const totalAnimals = db.prepare('SELECT COUNT(*) as count FROM animals').get().count;
    const rescued = db.prepare("SELECT COUNT(*) as count FROM animals WHERE status = 'rescued'").get().count;
    const adopted = db.prepare("SELECT COUNT(*) as count FROM animals WHERE status = 'adopted'").get().count;
    const urgent = db.prepare('SELECT COUNT(*) as count FROM animals WHERE condition_urgent = 1 AND status NOT IN (\'rescued\', \'adopted\')').get().count;
    const available = db.prepare("SELECT COUNT(*) as count FROM animals WHERE status = 'available_adoption'").get().count;
    const fostered = db.prepare("SELECT COUNT(*) as count FROM animals WHERE status = 'fostered'").get().count;
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    const ngos = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'ngo'").get().count;

    const recentAnimals = db.prepare(`
      SELECT a.*, u.name as reporter_name,
        (SELECT image_url FROM animal_images WHERE animal_id = a.id ORDER BY created_at ASC LIMIT 1) as primary_image
      FROM animals a
      LEFT JOIN users u ON a.reporter_id = u.id
      ORDER BY a.created_at DESC
      LIMIT 6
    `).all();

    const topRescuers = db.prepare(`
      SELECT name, reputation_score, role, avatar FROM users
      ORDER BY reputation_score DESC
      LIMIT 5
    `).all();

    return Response.json({
      stats: { totalAnimals, rescued, adopted, urgent, available, fostered, totalUsers, ngos },
      recentAnimals,
      topRescuers
    });
  } catch (error) {
    console.error('Stats error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
