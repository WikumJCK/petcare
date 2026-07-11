import getDb from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

// GET single animal with all details
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const db = getDb();

    const animal = db.prepare(`
      SELECT a.*, u.name as reporter_name, u.role as reporter_role, u.reputation_score as reporter_reputation
      FROM animals a
      LEFT JOIN users u ON a.reporter_id = u.id
      WHERE a.id = ?
    `).get(id);

    if (!animal) {
      return Response.json({ error: 'Animal not found' }, { status: 404 });
    }

    // Get images
    const images = db.prepare('SELECT * FROM animal_images WHERE animal_id = ? ORDER BY created_at ASC').all(id);

    // Get timeline/updates
    const updates = db.prepare(`
      SELECT au.*, u.name as user_name, u.role as user_role
      FROM animal_updates au
      LEFT JOIN users u ON au.user_id = u.id
      WHERE au.animal_id = ?
      ORDER BY au.created_at DESC
    `).all(id);

    // Get adoption info if any
    const adoption = db.prepare(`
      SELECT ad.*, u.name as adopter_name
      FROM adoptions ad
      LEFT JOIN users u ON ad.adopter_id = u.id
      WHERE ad.animal_id = ?
      ORDER BY ad.created_at DESC
      LIMIT 1
    `).get(id);

    return Response.json({ animal, images, updates, adoption });
  } catch (error) {
    console.error('Get animal error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT update animal status
export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { id } = await params;
    const db = getDb();
    const data = await request.json();

    const animal = db.prepare('SELECT * FROM animals WHERE id = ?').get(id);
    if (!animal) {
      return Response.json({ error: 'Animal not found' }, { status: 404 });
    }

    // Update status
    if (data.status) {
      db.prepare('UPDATE animals SET status = ?, updated_at = datetime(\'now\') WHERE id = ?').run(data.status, id);

      // Create update entry
      db.prepare(`
        INSERT INTO animal_updates (id, animal_id, user_id, update_type, message, old_status, new_status)
        VALUES (?, ?, ?, 'status_change', ?, ?, ?)
      `).run(uuidv4(), id, user.id, data.message || `Status changed to ${data.status}`, animal.status, data.status);

      // Award reputation for rescues
      if (data.status === 'rescued') {
        db.prepare('UPDATE users SET reputation_score = reputation_score + 20 WHERE id = ?').run(user.id);
      }
    }

    // Add comment/update
    if (data.comment) {
      db.prepare(`
        INSERT INTO animal_updates (id, animal_id, user_id, update_type, message)
        VALUES (?, ?, ?, 'comment', ?)
      `).run(uuidv4(), id, user.id, data.comment);
    }

    // Handle verification
    if (data.is_verified !== undefined) {
      db.prepare('UPDATE animals SET is_verified = ?, verification_notes = ? WHERE id = ?')
        .run(data.is_verified ? 1 : 0, data.verification_notes || '', id);
    }

    const updated = db.prepare('SELECT * FROM animals WHERE id = ?').get(id);
    return Response.json({ animal: updated });
  } catch (error) {
    console.error('Update animal error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
