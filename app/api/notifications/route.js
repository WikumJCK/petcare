import getDb from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const db = getDb();
    const notifications = db.prepare(`
      SELECT n.*, a.animal_type, a.status as animal_status
      FROM notifications n
      LEFT JOIN animals a ON n.animal_id = a.id
      WHERE n.user_id = ?
      ORDER BY n.created_at DESC
      LIMIT 50
    `).all(user.id);

    const unreadCount = db.prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0').get(user.id);

    return Response.json({ notifications, unreadCount: unreadCount.count });
  } catch (error) {
    console.error('Notifications error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const db = getDb();
    const data = await request.json();

    if (data.markAllRead) {
      db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(user.id);
    } else if (data.notificationId) {
      db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(data.notificationId, user.id);
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Update notifications error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
