'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getStatusLabel, getStatusEmoji, getAnimalEmoji, timeAgo, formatConditions } from '@/lib/utils';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

export default function MapPage() {
  const [animals, setAnimals] = useState([]);
  const [filters, setFilters] = useState({
    type: '',
    status: '',
    urgent: false,
    indoor_outdoor: '',
    verified: false,
  });
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);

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
      if (filters.indoor_outdoor) params.set('indoor_outdoor', filters.indoor_outdoor);
      if (filters.verified) params.set('verified', 'true');

      const res = await fetch(`/api/animals?${params}`);
      const data = await res.json();
      setAnimals(data.animals || []);
    } catch (err) {
      console.error('Failed to fetch animals:', err);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setFilters({ type: '', status: '', urgent: false, indoor_outdoor: '', verified: false });
  };

  const activeFilterCount = Object.values(filters).filter(v => v).length;

  return (
    <div className="min-h-screen pt-16">
      <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <div className="w-full lg:w-96 bg-dark-900 border-r border-dark-700/50 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-dark-700/50">
            <div className="flex items-center justify-between mb-3">
              <h1 className="font-heading text-xl font-bold">
                🗺️ Paw<span className="gradient-text">Map</span>
              </h1>
              <span className="text-xs text-dark-400 bg-dark-800 px-2 py-1 rounded-lg">
                {animals.length} animals
              </span>
            </div>

            {/* Filter toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`w-full btn-secondary text-sm py-2 ${activeFilterCount > 0 ? 'border-paw-500/30 text-paw-400' : ''}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
              </svg>
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>

            {/* Filters Panel */}
            {showFilters && (
              <div className="mt-3 space-y-3 fade-in">
                <div>
                  <label className="text-xs font-medium text-dark-400 block mb-1">Animal Type</label>
                  <select
                    value={filters.type}
                    onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
                    className="input-field text-sm py-2"
                  >
                    <option value="">All Types</option>
                    <option value="dog">🐕 Dogs</option>
                    <option value="cat">🐈 Cats</option>
                    <option value="bird">🐦 Birds</option>
                    <option value="rabbit">🐇 Rabbits</option>
                    <option value="cow">🐄 Cows</option>
                    <option value="other">🐾 Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-dark-400 block mb-1">Status</label>
                  <select
                    value={filters.status}
                    onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
                    className="input-field text-sm py-2"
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
                </div>

                <div>
                  <label className="text-xs font-medium text-dark-400 block mb-1">Location</label>
                  <select
                    value={filters.indoor_outdoor}
                    onChange={e => setFilters(f => ({ ...f, indoor_outdoor: e.target.value }))}
                    className="input-field text-sm py-2"
                  >
                    <option value="">All Locations</option>
                    <option value="outdoor">Outdoor</option>
                    <option value="indoor">Indoor</option>
                  </select>
                </div>

                <div className="flex gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.urgent}
                      onChange={e => setFilters(f => ({ ...f, urgent: e.target.checked }))}
                      className="w-4 h-4 accent-paw-500 rounded"
                    />
                    <span className="text-sm text-dark-300">🚨 Urgent only</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.verified}
                      onChange={e => setFilters(f => ({ ...f, verified: e.target.checked }))}
                      className="w-4 h-4 accent-paw-500 rounded"
                    />
                    <span className="text-sm text-dark-300">✓ Verified</span>
                  </label>
                </div>

                {activeFilterCount > 0 && (
                  <button onClick={clearFilters} className="text-xs text-paw-400 hover:underline">
                    Clear all filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="px-4 py-3 border-b border-dark-700/50">
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {[
                { emoji: '🟢', label: 'Adoption' },
                { emoji: '🔴', label: 'Urgent' },
                { emoji: '🟡', label: 'Reported' },
                { emoji: '🔵', label: 'Foster' },
                { emoji: '⚪', label: 'Rescued' },
              ].map(item => (
                <span key={item.label} className="text-[11px] text-dark-400 flex items-center gap-1">
                  {item.emoji} {item.label}
                </span>
              ))}
            </div>
          </div>

          {/* Animal List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <div className="w-8 h-8 border-2 border-paw-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : animals.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div className="text-4xl mb-3 opacity-40">🐾</div>
                <p className="text-dark-400 text-sm">No animals found with current filters.</p>
              </div>
            ) : (
              <div className="divide-y divide-dark-700/30">
                {animals.map(animal => (
                  <button
                    key={animal.id}
                    onClick={() => setSelectedAnimal(animal)}
                    className={`w-full text-left p-4 hover:bg-dark-800/50 transition-colors ${
                      selectedAnimal?.id === animal.id ? 'bg-dark-800/70 border-l-2 border-paw-500' : ''
                    }`}
                  >
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-dark-700 overflow-hidden">
                        {animal.primary_image ? (
                          <img src={animal.primary_image} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl opacity-40">
                            {getAnimalEmoji(animal.animal_type)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-medium text-sm text-dark-100 truncate">
                            {getAnimalEmoji(animal.animal_type)} {animal.breed || animal.animal_type}
                          </span>
                          {animal.condition_urgent === 1 && <span className="text-[10px] text-danger-400 font-bold">URGENT</span>}
                        </div>
                        <p className="text-xs text-dark-400 truncate">{animal.address || 'Location pinned'}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`status-badge status-${animal.status} text-[9px] py-0 px-1.5`}>
                            {getStatusEmoji(animal.status)} {getStatusLabel(animal.status)}
                          </span>
                          <span className="text-[10px] text-dark-500">{timeAgo(animal.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 relative">
          <MapView
            animals={animals}
            selectedAnimal={selectedAnimal}
            onSelectAnimal={setSelectedAnimal}
          />

          {/* Selected animal overlay */}
          {selectedAnimal && (
            <div className="absolute bottom-4 left-4 right-4 lg:left-auto lg:right-4 lg:w-96 glass-card p-4 fade-in z-[1000]">
              <button
                onClick={() => setSelectedAnimal(null)}
                className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-dark-700/80 flex items-center justify-center text-dark-400 hover:text-dark-100 transition-colors"
              >
                ✕
              </button>
              <div className="flex gap-3">
                <div className="w-16 h-16 rounded-xl bg-dark-700 overflow-hidden flex-shrink-0">
                  {selectedAnimal.primary_image ? (
                    <img src={selectedAnimal.primary_image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl opacity-40">
                      {getAnimalEmoji(selectedAnimal.animal_type)}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-semibold text-sm">
                    {getAnimalEmoji(selectedAnimal.animal_type)} {selectedAnimal.breed || selectedAnimal.animal_type}
                  </h3>
                  <p className="text-xs text-dark-400 mt-0.5">{selectedAnimal.address}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`status-badge status-${selectedAnimal.status} text-[10px]`}>
                      {getStatusEmoji(selectedAnimal.status)} {getStatusLabel(selectedAnimal.status)}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-dark-400 mt-3 line-clamp-2">{selectedAnimal.description}</p>
              <div className="flex gap-2 mt-3">
                <Link href={`/animals/${selectedAnimal.id}`} className="btn-primary text-xs py-2 px-4 flex-1 text-center">
                  View Details
                </Link>
                <button className="btn-secondary text-xs py-2 px-4">
                  📍 Directions
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
