'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AnimalCard from '@/components/AnimalCard';

export default function HomePage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentAnimals, setRecentAnimals] = useState([]);
  const [topRescuers, setTopRescuers] = useState([]);

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(data => {
        setStats(data.stats);
        setRecentAnimals(data.recentAnimals || []);
        setTopRescuers(data.topRescuers || []);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-16">
        {/* Background glows */}
        <div className="hero-glow bg-paw-500 top-20 -left-40" style={{ position: 'absolute' }}></div>
        <div className="hero-glow bg-rescue-500 bottom-20 -right-40" style={{ position: 'absolute' }}></div>
        <div className="hero-glow bg-blue-500 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-[0.08]" style={{ position: 'absolute' }}></div>

        {/* Floating paw prints */}
        <div className="absolute top-32 left-[10%] text-6xl opacity-10 floating-paw select-none">🐾</div>
        <div className="absolute top-48 right-[15%] text-4xl opacity-10 floating-paw-delay select-none">🐾</div>
        <div className="absolute bottom-32 left-[20%] text-5xl opacity-10 floating-paw select-none">🐾</div>
        <div className="absolute bottom-48 right-[10%] text-3xl opacity-10 floating-paw-delay select-none">🐾</div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <div className="slide-up">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-paw-500/10 border border-paw-500/20 mb-8">
              <span className="w-2 h-2 rounded-full bg-rescue-400 animate-pulse"></span>
              <span className="text-sm font-medium text-paw-300">Community Rescue Network</span>
            </div>

            {/* Heading */}
            <h1 className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[1.05] mb-6 tracking-tight">
              <span className="text-dark-100">Every Stray</span>
              <br />
              <span className="text-dark-100">Deserves a</span>{' '}
              <span className="gradient-text">Home</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-dark-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Connect stray animals with people who can rescue, foster, adopt, or provide temporary care.
              Report animals in need, track rescues in real-time, and change lives — one paw at a time.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
              <Link href="/report" className="btn-primary text-base px-8 py-3.5 shadow-lg shadow-paw-500/25">
                <span>📢</span> Report a Stray
              </Link>
              <Link href="/map" className="btn-secondary text-base px-8 py-3.5">
                <span>🗺️</span> Explore Map
              </Link>
              <Link href="/animals" className="btn-secondary text-base px-8 py-3.5">
                <span>🐾</span> Browse Animals
              </Link>
            </div>

            {/* Quick Stats */}
            {stats && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
                {[
                  { value: stats.totalAnimals, label: 'Animals reported', icon: '📋' },
                  { value: stats.rescued, label: 'Rescued', icon: '🏥' },
                  { value: stats.adopted, label: 'Adopted', icon: '🏠' },
                  { value: stats.urgent, label: 'Need urgent help', icon: '🚨' },
                ].map((stat, i) => (
                  <div key={i} className="glass-card-light p-4 text-center">
                    <div className="text-2xl mb-1">{stat.icon}</div>
                    <div className="text-2xl sm:text-3xl font-heading font-bold text-dark-100">{stat.value}</div>
                    <div className="text-xs text-dark-400 font-medium">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-dark-500 animate-bounce">
          <span className="text-xs font-medium">Scroll</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="6,9 12,15 18,9"/>
          </svg>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 px-4 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-4">
              How <span className="gradient-text">Home4Paws</span> Works
            </h2>
            <p className="text-dark-400 max-w-xl mx-auto">
              A simple yet powerful workflow to connect animals in need with caring people nearby.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '01', icon: '📸', title: 'Report', desc: 'Spot a stray? Take a photo, pin the location, and describe the situation.' },
              { step: '02', icon: '📡', title: 'Notify', desc: 'Nearby users and rescue organizations are instantly alerted.' },
              { step: '03', icon: '🤝', title: 'Rescue', desc: 'Volunteers respond, provide aid, and update the rescue status.' },
              { step: '04', icon: '🏠', title: 'Home', desc: 'The animal is fostered or adopted into a loving permanent home.' },
            ].map((item, i) => (
              <div key={i} className="glass-card p-6 relative group hover:border-paw-500/30 transition-all duration-300">
                <div className="absolute -top-3 left-6 text-xs font-bold text-paw-500 bg-dark-900 px-2 py-0.5 rounded-md border border-dark-700">
                  STEP {item.step}
                </div>
                <div className="text-4xl mb-4 mt-2 group-hover:scale-110 transition-transform">{item.icon}</div>
                <h3 className="font-heading text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-dark-400 leading-relaxed">{item.desc}</p>
                {i < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 text-dark-600 text-xl">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Animals Section */}
      {recentAnimals.length > 0 && (
        <section className="py-24 px-4 bg-dark-800/30">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="font-heading text-3xl font-bold mb-2">
                  Recent <span className="gradient-text">Reports</span>
                </h2>
                <p className="text-dark-400 text-sm">Animals recently reported by the community</p>
              </div>
              <Link href="/animals" className="btn-secondary text-sm">
                View All →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentAnimals.map(animal => (
                <AnimalCard key={animal.id} animal={animal} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features Grid */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-4">
              Packed with <span className="gradient-text">Features</span>
            </h2>
            <p className="text-dark-400 max-w-xl mx-auto">
              Everything you need to make animal rescue efficient and community-driven.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '🗺️', title: 'Interactive Map', desc: 'Live map with color-coded markers for strays, rescues, fosters, and adoptions.' },
              { icon: '📡', title: 'Nearby Alerts', desc: 'Get notified when a stray animal is reported within your chosen radius.' },
              { icon: '📊', title: 'Rescue Tracking', desc: 'Follow the entire journey from report to rescue to forever home.' },
              { icon: '🏥', title: 'Vet Directory', desc: 'Find nearby veterinary clinics and emergency hospitals quickly.' },
              { icon: '💝', title: 'Foster Network', desc: 'Register as a foster parent and connect with animals needing temporary care.' },
              { icon: '🏆', title: 'Trust Scores', desc: 'Build reputation through verified rescues, accurate reports, and adoptions.' },
              { icon: '🔍', title: 'Lost & Found', desc: 'Dedicated section for lost pets with image matching to found reports.' },
              { icon: '💰', title: 'Donations', desc: 'Support rescue efforts with food, medical, or direct NGO donations.' },
              { icon: '🛡️', title: 'Anti-Abuse', desc: 'GPS verification, community review, and admin moderation keep reports genuine.' },
            ].map((feature, i) => (
              <div key={i} className="glass-card-light p-6 group hover:border-paw-500/20 transition-all duration-300">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">{feature.icon}</div>
                <h3 className="font-heading text-base font-semibold mb-1.5">{feature.title}</h3>
                <p className="text-sm text-dark-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Rescuers */}
      {topRescuers.length > 0 && (
        <section className="py-24 px-4 bg-dark-800/30">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-heading text-3xl font-bold mb-3">
                Top <span className="gradient-text">Rescuers</span>
              </h2>
              <p className="text-dark-400">Community heroes making a difference</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {topRescuers.map((rescuer, i) => (
                <div key={i} className="glass-card p-5 text-center group hover:border-paw-500/30 transition-all">
                  <div className="relative inline-block mb-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-paw-400/20 to-rescue-400/20 border border-dark-600/50 flex items-center justify-center text-xl font-bold text-paw-400 mx-auto">
                      {rescuer.name?.charAt(0)}
                    </div>
                    {i === 0 && <span className="absolute -top-2 -right-2 text-xl">👑</span>}
                    {i === 1 && <span className="absolute -top-2 -right-2 text-lg">🥈</span>}
                    {i === 2 && <span className="absolute -top-2 -right-2 text-lg">🥉</span>}
                  </div>
                  <h4 className="font-heading font-semibold text-sm truncate">{rescuer.name}</h4>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <span className="text-paw-400 text-sm">⭐</span>
                    <span className="text-sm font-medium text-dark-300">{rescuer.reputation_score} pts</span>
                  </div>
                  {rescuer.role === 'ngo' && (
                    <span className="inline-block mt-2 text-[10px] font-bold uppercase bg-rescue-500/15 text-rescue-400 px-2 py-0.5 rounded-full">Verified NGO</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="hero-glow bg-paw-500 top-0 right-0" style={{ position: 'absolute' }}></div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h2 className="font-heading text-4xl sm:text-5xl font-bold mb-6">
            Ready to Save a <span className="gradient-text">Life?</span>
          </h2>
          <p className="text-dark-400 text-lg mb-10 max-w-xl mx-auto">
            Every report matters. Every rescue counts. Join our growing community of animal lovers making the streets safer for strays.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {!user && (
              <Link href="/register" className="btn-primary text-base px-10 py-4 shadow-lg shadow-paw-500/25">
                Join Home4Paws — It&apos;s Free
              </Link>
            )}
            <Link href="/report" className="btn-secondary text-base px-10 py-4">
              Report a Stray Now
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-800 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-paw-400 to-paw-600 flex items-center justify-center">
                  <span>🐾</span>
                </div>
                <span className="font-heading font-bold text-lg">Home4Paws</span>
              </div>
              <p className="text-sm text-dark-400 leading-relaxed max-w-sm">
                A community-driven platform connecting stray animals with caring hearts.
                Every animal deserves safety, love, and a place to call home.
              </p>
            </div>
            <div>
              <h4 className="font-heading font-semibold text-sm mb-3 text-dark-200">Platform</h4>
              <div className="space-y-2">
                <Link href="/map" className="block text-sm text-dark-400 hover:text-paw-400 transition-colors">Interactive Map</Link>
                <Link href="/animals" className="block text-sm text-dark-400 hover:text-paw-400 transition-colors">Browse Animals</Link>
                <Link href="/report" className="block text-sm text-dark-400 hover:text-paw-400 transition-colors">Report a Stray</Link>
              </div>
            </div>
            <div>
              <h4 className="font-heading font-semibold text-sm mb-3 text-dark-200">Community</h4>
              <div className="space-y-2">
                <Link href="/dashboard" className="block text-sm text-dark-400 hover:text-paw-400 transition-colors">Dashboard</Link>
                <Link href="/register" className="block text-sm text-dark-400 hover:text-paw-400 transition-colors">Join Us</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-dark-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-dark-500">© 2026 Home4Paws. Built with ❤️ for animals everywhere.</p>
            <p className="text-xs text-dark-500">Making streets safer, one paw at a time.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
