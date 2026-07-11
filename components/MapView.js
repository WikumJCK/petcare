'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { getStatusColor, getAnimalEmoji, getStatusLabel, getStatusEmoji } from '@/lib/utils';

// Fix leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function createCustomIcon(animal) {
  const color = getStatusColor(animal.status);
  const emoji = getAnimalEmoji(animal.animal_type);
  const isUrgent = animal.condition_urgent || animal.condition_injured;

  return L.divIcon({
    className: 'custom-map-marker',
    html: `
      <div style="
        position: relative;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        ${isUrgent ? `
          <div style="
            position: absolute;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: ${color};
            opacity: 0.3;
            animation: pulse-ring 2s ease-out infinite;
          "></div>
        ` : ''}
        <div style="
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: ${color}20;
          border: 2.5px solid ${color};
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          box-shadow: 0 4px 12px ${color}40;
          position: relative;
          z-index: 2;
          backdrop-filter: blur(4px);
        ">${emoji}</div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -24],
  });
}

export default function MapView({ animals = [], selectedAnimal, onSelectAnimal }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  // Initialize map
  useEffect(() => {
    if (mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [12.9716, 77.5946], // Bangalore default
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    // Try to get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          map.setView([pos.coords.latitude, pos.coords.longitude], 14);
        },
        () => {
          // Keep default center
        }
      );
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update markers when animals change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing markers
    markersRef.current.forEach(m => map.removeLayer(m));
    markersRef.current = [];

    animals.forEach(animal => {
      if (!animal.latitude || !animal.longitude) return;

      const icon = createCustomIcon(animal);
      const marker = L.marker([animal.latitude, animal.longitude], { icon })
        .addTo(map);

      const conditions = [];
      if (animal.condition_injured) conditions.push('Injured');
      if (animal.condition_urgent) conditions.push('Urgent');
      if (animal.condition_hungry) conditions.push('Hungry');
      if (animal.condition_friendly) conditions.push('Friendly');

      marker.bindPopup(`
        <div style="min-width: 200px; font-family: 'Inter', sans-serif;">
          <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">
            ${getAnimalEmoji(animal.animal_type)} ${animal.breed || animal.animal_type}
          </div>
          <div style="font-size: 12px; color: #A8A29E; margin-bottom: 6px;">
            ${animal.address || 'Location pinned'}
          </div>
          <div style="font-size: 11px; margin-bottom: 8px;">
            ${getStatusEmoji(animal.status)} ${getStatusLabel(animal.status)}
          </div>
          ${conditions.length > 0 ? `
            <div style="font-size: 11px; color: #78716C; margin-bottom: 8px;">
              ${conditions.join(' · ')}
            </div>
          ` : ''}
          <a href="/animals/${animal.id}" style="
            display: inline-block;
            background: linear-gradient(135deg, #F97316, #EA580C);
            color: white;
            padding: 4px 12px;
            border-radius: 8px;
            font-size: 11px;
            font-weight: 600;
            text-decoration: none;
          ">View Details →</a>
        </div>
      `, { className: 'custom-popup' });

      marker.on('click', () => {
        if (onSelectAnimal) onSelectAnimal(animal);
      });

      markersRef.current.push(marker);
    });

    // Fit bounds if we have animals
    if (animals.length > 0) {
      const group = L.featureGroup(markersRef.current);
      if (group.getBounds().isValid()) {
        map.fitBounds(group.getBounds().pad(0.1));
      }
    }
  }, [animals, onSelectAnimal]);

  // Pan to selected animal
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedAnimal) return;

    map.setView([selectedAnimal.latitude, selectedAnimal.longitude], 16, {
      animate: true,
      duration: 0.5,
    });
  }, [selectedAnimal]);

  return (
    <div ref={mapRef} className="w-full h-full" style={{ minHeight: '400px' }} />
  );
}
