'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import AnimalCard from '@/components/AnimalCard';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [myAnimals, setMyAnimals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      fetchData();
    }
  }, [user, authLoading]);

  const fetchData = async () => {
    try {
      const [statsRes, animalsRes, notifRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/animals?limit=50'),
        fetch('/api/notifications'),
      ]);

      const statsData = await statsRes.json();
      const animalsData = await animalsRes.json();
      const notifData = await notifRes.json();

      setStats(statsData.stats);
      // Filter to show only user's reported animals
      setMyAnimals(animalsData.animals || []);
      setNotifications(notifData.notifications?.slice(0, 5) || []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-paw-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Welcome Header */}
        <div className="glass-card p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-paw-400/20 to-rescue-400/20 border border-dark-600/50 flex items-center justify-center text-2xl font-bold text-paw-400">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="font-heading text-2xl sm:text-3xl font-bold">
                Welcome back, <span className="gradient-text">{user.name?.split(' ')[0]}</span>! 👋
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <span className="text-sm text-dark-400">{user.email}</span>
                <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-md ${
                  user.role === 'admin' ? 'bg-danger-500/15 text-danger-400' :
                  user.role === 'ngo' ? 'bg-rescue-500/15 text-rescue-400' :
                  'bg-paw-500/15 text-paw-400'
                }`}>
                  {user.role === 'ngo' ? '🏥 NGO' : user.role === 'admin' ? '🛡️ Admin' : '👤 User'}
                </span>
                <span className="text-sm text-dark-400">⭐ {user.reputation_score || 0} reputation</span>
              </div>
            </div>
            <Link href="/report" className="btn-primary">
              📢 New Report
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { value: stats.totalAnimals, label: 'Total Reports', icon: '📋', color: 'paw' },
              { value: stats.rescued, label: 'Rescued', icon: '🏥', color: 'rescue' },
              { value: stats.adopted, label: 'Adopted', icon: '🏠', color: 'rescue' },
              { value: stats.urgent, label: 'Urgent Now', icon: '🚨', color: 'danger' },
            ].map((stat, i) => (
              <div key={i} className="glass-card p-5 group hover:border-paw-500/20 transition-all">
                <div className="text-2xl mb-2">{stat.icon}</div>
                <div className="text-3xl font-heading font-bold text-dark-100">{stat.value}</div>
                <div className="text-xs text-dark-400 font-medium mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Reports */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-xl font-semibold">📋 Recent Reports</h2>
              <Link href="/animals" className="text-sm text-paw-400 hover:underline">View all →</Link>
            </div>
            {myAnimals.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {myAnimals.slice(0, 4).map(animal => (
                  <AnimalCard key={animal.id} animal={animal} />
                ))}
              </div>
            ) : (
              <div className="glass-card p-8 text-center">
                <div className="text-4xl mb-3 opacity-30">🐾</div>
                <p className="text-dark-400 text-sm">No reports yet.</p>
                <Link href="/report" className="btn-primary mt-4 inline-flex">Report a Stray</Link>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent Notifications */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading text-base font-semibold">🔔 Notifications</h3>
                <Link href="/notifications" className="text-xs text-paw-400 hover:underline">View all</Link>
              </div>
              {notifications.length > 0 ? (
                <div className="space-y-3">
                  {notifications.map((notif, i) => (
                    <div key={i} className={`p-3 rounded-xl text-sm ${notif.is_read ? 'bg-dark-800/30' : 'bg-paw-500/5 border border-paw-500/10'}`}>
                      <p className="text-dark-300 text-xs leading-relaxed">{notif.message}</p>
                      <p className="text-[10px] text-dark-500 mt-1">{new Date(notif.created_at).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-dark-500 text-center py-4">No notifications yet.</p>
              )}
            </div>

            {/* Quick Links */}
            <div className="glass-card p-5">
              <h3 className="font-heading text-base font-semibold mb-3">⚡ Quick Actions</h3>
              <div className="space-y-2">
                <Link href="/report" className="block w-full btn-primary text-sm py-2.5 text-center">📢 Report a Stray</Link>
                <Link href="/map" className="block w-full btn-secondary text-sm py-2.5 text-center">🗺️ Open Map</Link>
                <Link href="/animals?status=available_adoption" className="block w-full btn-secondary text-sm py-2.5 text-center">💚 Adopt an Animal</Link>
              </div>
            </div>

            {/* Community Stats */}
            {stats && (
              <div className="glass-card p-5">
                <h3 className="font-heading text-base font-semibold mb-3">🌐 Community</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-dark-400">Total Users</span>
                    <span className="text-dark-200 font-medium">{stats.totalUsers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-400">Verified NGOs</span>
                    <span className="text-dark-200 font-medium">{stats.ngos}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-400">In Foster Care</span>
                    <span className="text-dark-200 font-medium">{stats.fostered}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-400">Available for Adoption</span>
                    <span className="text-dark-200 font-medium">{stats.available}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
