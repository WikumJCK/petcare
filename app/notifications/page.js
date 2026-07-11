'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { getAnimalEmoji, timeAgo } from '@/lib/utils';

export default function NotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) fetchNotifications();
  }, [user, authLoading]);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAllRead: true }),
      });
      setNotifications(notifs => notifs.map(n => ({ ...n, is_read: 1 })));
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const typeIcons = {
    info: '📢',
    alert: '🚨',
    rescue: '🏥',
    adoption: '🏠',
    nearby: '📍',
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-paw-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-heading text-3xl font-bold">🔔 Notifications</h1>
            {unread > 0 && (
              <p className="text-sm text-paw-400 mt-1">{unread} unread notification{unread > 1 ? 's' : ''}</p>
            )}
          </div>
          {unread > 0 && (
            <button onClick={markAllRead} className="btn-secondary text-sm">
              ✓ Mark all read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-5xl mb-4 opacity-30">🔔</div>
            <h2 className="font-heading text-lg font-semibold text-dark-300 mb-2">No notifications yet</h2>
            <p className="text-sm text-dark-400">When animals are reported near you, you&apos;ll see alerts here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif, i) => (
              <div
                key={i}
                className={`glass-card p-4 transition-all hover:border-dark-600/60 ${
                  !notif.is_read ? 'border-l-2 border-l-paw-500 bg-paw-500/[0.03]' : ''
                }`}
              >
                <div className="flex gap-3">
                  <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                    notif.type === 'alert' ? 'bg-danger-500/15' :
                    notif.type === 'rescue' ? 'bg-rescue-500/15' :
                    notif.type === 'nearby' ? 'bg-paw-500/15' : 'bg-dark-700/50'
                  }`}>
                    {typeIcons[notif.type] || '📢'}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-dark-200 leading-relaxed">{notif.message}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-dark-500">{timeAgo(notif.created_at)}</span>
                      {notif.animal_id && (
                        <Link href={`/animals/${notif.animal_id}`} className="text-xs text-paw-400 hover:underline">
                          View Report →
                        </Link>
                      )}
                    </div>
                  </div>
                  {!notif.is_read && (
                    <div className="flex-shrink-0 w-2 h-2 rounded-full bg-paw-500 mt-2"></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
