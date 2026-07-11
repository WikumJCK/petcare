import getDb from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

// GET all animals with filters
export async function GET(request) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);

    const type = searchParams.get('type');
    const status = searchParams.get('status');
    const urgent = searchParams.get('urgent');
    const indoor_outdoor = searchParams.get('indoor_outdoor');
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const radius = searchParams.get('radius') || '10';
    const verified = searchParams.get('verified');
    const sort = searchParams.get('sort') || 'recent';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    let query = `
      SELECT a.*, u.name as reporter_name, u.role as reporter_role,
        (SELECT image_url FROM animal_images WHERE animal_id = a.id ORDER BY created_at ASC LIMIT 1) as primary_image
      FROM animals a
      LEFT JOIN users u ON a.reporter_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (type) {
      query += ' AND a.animal_type = ?';
      params.push(type);
    }
    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }
    if (urgent === 'true') {
      query += ' AND a.condition_urgent = 1';
    }
    if (indoor_outdoor) {
      query += ' AND a.indoor_outdoor = ?';
      params.push(indoor_outdoor);
    }
    if (verified === 'true') {
      query += ' AND a.is_verified = 1';
    }

    if (sort === 'recent') {
      query += ' ORDER BY a.created_at DESC';
    } else if (sort === 'urgent') {
      query += ' ORDER BY a.condition_urgent DESC, a.created_at DESC';
    }

    query += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const animals = db.prepare(query).all(...params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM animals WHERE 1=1';
    const countParams = [];
    if (type) { countQuery += ' AND animal_type = ?'; countParams.push(type); }
    if (status) { countQuery += ' AND status = ?'; countParams.push(status); }
    if (urgent === 'true') { countQuery += ' AND condition_urgent = 1'; }

    const { total } = db.prepare(countQuery).get(...countParams);

    return Response.json({ animals, total });
  } catch (error) {
    console.error('Get animals error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST create new animal report
export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const db = getDb();
    const data = await request.json();

    const id = uuidv4();

    db.prepare(`
      INSERT INTO animals (id, reporter_id, animal_type, breed, approx_age, gender, color, size, animal_count,
        status, condition_injured, condition_sick, condition_hungry, condition_pregnant, condition_with_babies,
        condition_aggressive, condition_friendly, condition_urgent,
        latitude, longitude, address, indoor_outdoor, location_detail, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, user.id,
      data.animal_type, data.breed || '', data.approx_age || '', data.gender || 'unknown',
      data.color || '', data.size || 'medium', data.animal_count || 1,
      data.status || 'reported',
      data.condition_injured ? 1 : 0, data.condition_sick ? 1 : 0,
      data.condition_hungry ? 1 : 0, data.condition_pregnant ? 1 : 0,
      data.condition_with_babies ? 1 : 0, data.condition_aggressive ? 1 : 0,
      data.condition_friendly ? 1 : 0, data.condition_urgent ? 1 : 0,
      data.latitude, data.longitude, data.address || '',
      data.indoor_outdoor || 'outdoor', data.location_detail || '', data.description || ''
    );

    // Handle images
    if (data.images && data.images.length > 0) {
      const insertImage = db.prepare(
        'INSERT INTO animal_images (id, animal_id, image_url, image_type, uploaded_by) VALUES (?, ?, ?, ?, ?)'
      );
      for (const imageUrl of data.images) {
        insertImage.run(uuidv4(), id, imageUrl, 'report', user.id);
      }
    }

    // Create initial update entry
    db.prepare(`
      INSERT INTO animal_updates (id, animal_id, user_id, update_type, message, new_status)
      VALUES (?, ?, ?, 'status_change', 'Animal reported', 'reported')
    `).run(uuidv4(), id, user.id);

    // Update reporter's reputation
    db.prepare('UPDATE users SET reputation_score = reputation_score + 5 WHERE id = ?').run(user.id);

    // Create notifications for nearby users
    const nearbyUsers = db.prepare(`
      SELECT id, notification_radius, notify_dogs, notify_cats, notify_emergency FROM users
      WHERE id != ? AND location_lat != 0 AND location_lng != 0
    `).all(user.id);

    const notifInsert = db.prepare(
      'INSERT INTO notifications (id, user_id, animal_id, message, type) VALUES (?, ?, ?, ?, ?)'
    );

    for (const nearby of nearbyUsers) {
      // Simple distance check
      const dlat = Math.abs(nearby.location_lat || 0 - data.latitude);
      const dlng = Math.abs(nearby.location_lng || 0 - data.longitude);
      const approxDist = Math.sqrt(dlat * dlat + dlng * dlng) * 111; // rough km conversion

      if (approxDist <= (nearby.notification_radius || 5)) {
        // Check notification preferences
        if (data.animal_type === 'dog' && !nearby.notify_dogs) continue;
        if (data.animal_type === 'cat' && !nearby.notify_cats) continue;
        if (data.condition_urgent && !nearby.notify_emergency) continue;

        const emoji = data.animal_type === 'dog' ? '🐕' : data.animal_type === 'cat' ? '🐈' : '🐾';
        const urgentText = data.condition_urgent ? ' needing urgent help' : '';
        const msg = `${emoji} A stray ${data.animal_type}${urgentText} was reported ${approxDist.toFixed(1)}km from you near ${data.address || 'your area'}.`;

        notifInsert.run(uuidv4(), nearby.id, id, msg, data.condition_urgent ? 'alert' : 'nearby');
      }
    }

    const animal = db.prepare('SELECT * FROM animals WHERE id = ?').get(id);
    return Response.json({ animal }, { status: 201 });
  } catch (error) {
    console.error('Create animal error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
