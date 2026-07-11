'use client';

import Link from 'next/link';
import { getStatusLabel, getStatusEmoji, getAnimalEmoji, timeAgo, formatConditions } from '@/lib/utils';

export default function AnimalCard({ animal }) {
  const conditions = formatConditions(animal);
  const isUrgent = animal.condition_urgent || animal.condition_injured;

  return (
    <Link href={`/animals/${animal.id}`}>
      <div className={`glass-card overflow-hidden group hover:border-paw-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/20 ${
        isUrgent ? 'border-danger-500/30' : ''
      }`}>
        {/* Image / Placeholder */}
        <div className="relative h-48 bg-dark-700 overflow-hidden">
          {animal.primary_image ? (
            <img
              src={animal.primary_image}
              alt={`${animal.animal_type} - ${animal.breed || 'Unknown breed'}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-dark-700 to-dark-800">
              <span className="text-6xl opacity-30">{getAnimalEmoji(animal.animal_type)}</span>
            </div>
          )}

          {/* Status badge overlay */}
          <div className="absolute top-3 left-3">
            <span className={`status-badge status-${animal.status}`}>
              {getStatusEmoji(animal.status)} {getStatusLabel(animal.status)}
            </span>
          </div>

          {/* Urgent indicator */}
          {isUrgent && (
            <div className="absolute top-3 right-3">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-danger-500/90 text-white text-xs font-bold animate-pulse">
                🚨 URGENT
              </span>
            </div>
          )}

          {/* Time overlay */}
          <div className="absolute bottom-3 right-3">
            <span className="text-[11px] font-medium bg-black/60 backdrop-blur-sm text-dark-200 px-2 py-1 rounded-md">
              {timeAgo(animal.created_at)}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <h3 className="font-heading font-semibold text-base text-dark-100 group-hover:text-paw-400 transition-colors">
                {getAnimalEmoji(animal.animal_type)} {animal.breed || animal.animal_type.charAt(0).toUpperCase() + animal.animal_type.slice(1)}
              </h3>
              <p className="text-xs text-dark-400 mt-0.5 flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                {animal.address || `${animal.latitude?.toFixed(3)}, ${animal.longitude?.toFixed(3)}`}
              </p>
            </div>
            <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md ${
              animal.indoor_outdoor === 'indoor' ? 'bg-blue-500/15 text-blue-400' : 'bg-yellow-500/15 text-yellow-400'
            }`}>
              {animal.indoor_outdoor}
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-dark-400 leading-relaxed line-clamp-2 mb-3">
            {animal.description}
          </p>

          {/* Condition tags */}
          {conditions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {conditions.slice(0, 4).map((cond, i) => (
                <span key={i} className={`condition-tag condition-${cond.toLowerCase().replace(/\s+/g, '_').replace('needs_urgent_help', 'urgent')}`}>
                  {cond}
                </span>
              ))}
              {conditions.length > 4 && (
                <span className="condition-tag condition-default">+{conditions.length - 4}</span>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-dark-700/50">
            <span className="text-xs text-dark-500">
              by <span className="text-dark-300 font-medium">{animal.reporter_name || 'Anonymous'}</span>
              {animal.reporter_role === 'ngo' && <span className="ml-1 text-rescue-400">✓</span>}
            </span>
            <span className="text-xs text-paw-400 font-medium group-hover:underline">
              View Details →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
