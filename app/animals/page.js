'use client';

import { useState, useEffect } from 'react';
import AnimalCard from '@/components/AnimalCard';

export default function AnimalsPage() {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({
    type: '', status: '', urgent: false, sort: 'recent'
  });

  useEffect(() => {
    fetchAnimals();
  }, [filters]);

  const fetchAnimals = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.type) params.set('type', filters.type);
      if (filters.status) params.set('status', filters.status);
      if (filters.urgent) params.set('urgent', 'true');
      params.set('sort', filters.sort);

      const res = await fetch(`/api/animals?${params}`);
      const data = await res.json();
      setAnimals(data.animals || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to fetch animals:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold mb-2">
            🐾 Browse <span className="gradient-text">Animals</span>
          </h1>
          <p className="text-dark-400">
            {total} animals reported by the community
          </p>
        </div>

        {/* Filters Bar */}
        <div className="glass-card p-4 mb-8">
          <div className="flex flex-wrap gap-3 items-center">
            <select
              value={filters.type}
              onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
              className="input-field text-sm py-2 w-auto min-w-[140px]"
            >
              <option value="">All Types</option>
              <option value="dog">🐕 Dogs</option>
              <option value="cat">🐈 Cats</option>
              <option value="bird">🐦 Birds</option>
              <option value="rabbit">🐇 Rabbits</option>
              <option value="cow">🐄 Cows</option>
              <option value="other">🐾 Other</option>
            </select>

            <select
              value={filters.status}
              onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
              className="input-field text-sm py-2 w-auto min-w-[180px]"
            >
              <option value="">All Statuses</option>
              <option value="reported">🟡 Reported</option>
              <option value="volunteer_enroute">🟠 Volunteer En Route</option>
              <option value="rescued">⚪ Rescued</option>
              <option value="fostered">🔵 Fostered</option>
              <option value="available_adoption">🟢 Available for Adoption</option>
              <option value="adopted">✅ Adopted</option>
              <option value="lost">🔴 Lost Pet</option>
              <option value="found">🟣 Found Pet</option>
            </select>

            <select
              value={filters.sort}
              onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))}
              className="input-field text-sm py-2 w-auto min-w-[140px]"
            >
              <option value="recent">Most Recent</option>
              <option value="urgent">Most Urgent</option>
            </select>

            <label className="flex items-center gap-2 cursor-pointer ml-auto">
              <input
                type="checkbox"
                checked={filters.urgent}
                onChange={e => setFilters(f => ({ ...f, urgent: e.target.checked }))}
                className="w-4 h-4 accent-paw-500 rounded"
              />
              <span className="text-sm text-dark-300">🚨 Urgent only</span>
            </label>
          </div>
        </div>

        {/* Animals Grid */}
        {loading ? (
          <div className="flex items-center justify-center h-60">
            <div className="w-10 h-10 border-3 border-paw-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : animals.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4 opacity-30">🐾</div>
            <h2 className="font-heading text-xl font-semibold mb-2 text-dark-300">No animals found</h2>
            <p className="text-dark-400 text-sm">Try adjusting your filters or check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {animals.map(animal => (
              <AnimalCard key={animal.id} animal={animal} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
