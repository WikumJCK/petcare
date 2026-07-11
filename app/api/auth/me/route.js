import { getCurrentUser } from '@/lib/auth';
import getDb from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ user: null }, { status: 200 });
    }

    const db = getDb();
    const dbUser = db.prepare('SELECT id, name, email, role, avatar, reputation_score, phone, location_lat, location_lng, can_foster_cats, can_foster_dogs, foster_capacity, notification_radius, notify_dogs, notify_cats, notify_emergency, created_at FROM users WHERE id = ?').get(user.id);

    if (!dbUser) {
      return Response.json({ user: null }, { status: 200 });
    }

    return Response.json({ user: dbUser });
  } catch (error) {
    console.error('Me error:', error);
    return Response.json({ user: null }, { status: 200 });
  }
}
