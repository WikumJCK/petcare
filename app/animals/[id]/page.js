'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { getStatusLabel, getStatusEmoji, getAnimalEmoji, timeAgo, formatConditions, getStatusColor } from '@/lib/utils';

export default function AnimalDetailPage({ params }) {
  const { id } = use(params);
  const { user } = useAuth();
  const [animal, setAnimal] = useState(null);
  const [images, setImages] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [adoption, setAdoption] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [statusUpdate, setStatusUpdate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAnimal();
  }, [id]);

  const fetchAnimal = async () => {
    try {
      const res = await fetch(`/api/animals/${id}`);
      const data = await res.json();
      if (data.animal) {
        setAnimal(data.animal);
        setImages(data.images || []);
        setUpdates(data.updates || []);
        setAdoption(data.adoption);
      }
    } catch (err) {
      console.error('Failed to fetch:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!user) return alert('Please log in first');
    setSubmitting(true);
    try {
      await fetch(`/api/animals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, message: `Status updated to ${newStatus}` }),
      });
      fetchAnimal();
    } catch (err) {
      console.error('Update failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return alert('Please log in first');
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await fetch(`/api/animals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment: comment.trim() }),
      });
      setComment('');
      fetchAnimal();
    } catch (err) {
      console.error('Comment failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-paw-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!animal) {
    return (
      <div className="min-h-screen pt-20 flex flex-col items-center justify-center">
        <div className="text-6xl mb-4">🐾</div>
        <h1 className="font-heading text-2xl font-bold mb-2">Animal Not Found</h1>
        <p className="text-dark-400 mb-6">This report may have been removed or doesn&apos;t exist.</p>
        <Link href="/animals" className="btn-primary">← Back to Animals</Link>
      </div>
    );
  }

  const conditions = formatConditions(animal);
  const isUrgent = animal.condition_urgent || animal.condition_injured;

  const statusFlow = [
    { value: 'reported', label: '📋 Reported' },
    { value: 'volunteer_enroute', label: '🏃 Volunteer En Route' },
    { value: 'rescued', label: '🏥 Rescued' },
    { value: 'fostered', label: '🏠 Fostered' },
    { value: 'available_adoption', label: '💚 Available for Adoption' },
    { value: 'adopted', label: '✅ Adopted' },
  ];

  const currentStepIndex = statusFlow.findIndex(s => s.value === animal.status);

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-dark-400 mb-6">
          <Link href="/animals" className="hover:text-paw-400 transition-colors">Animals</Link>
          <span>/</span>
          <span className="text-dark-200">{animal.breed || animal.animal_type}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Card */}
            <div className="glass-card overflow-hidden">
              {/* Image gallery */}
              <div className="relative h-64 sm:h-80 bg-dark-700">
                {images.length > 0 ? (
                  <img src={images[0].image_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-dark-700 to-dark-800">
                    <span className="text-8xl opacity-20">{getAnimalEmoji(animal.animal_type)}</span>
                  </div>
                )}

                {isUrgent && (
                  <div className="absolute top-4 right-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-danger-500/90 text-white text-sm font-bold animate-pulse">
                      🚨 NEEDS URGENT HELP
                    </span>
                  </div>
                )}

                <div className="absolute top-4 left-4">
                  <span className={`status-badge status-${animal.status} text-sm`}>
                    {getStatusEmoji(animal.status)} {getStatusLabel(animal.status)}
                  </span>
                </div>
              </div>

              {/* Image thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 p-4 border-b border-dark-700/50 overflow-x-auto">
                  {images.map((img, i) => (
                    <div key={i} className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 border-dark-600/50 hover:border-paw-500 transition-colors cursor-pointer">
                      <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}

              {/* Details */}
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h1 className="font-heading text-2xl sm:text-3xl font-bold">
                      {getAnimalEmoji(animal.animal_type)} {animal.breed || animal.animal_type.charAt(0).toUpperCase() + animal.animal_type.slice(1)}
                    </h1>
                    <p className="text-dark-400 text-sm mt-1 flex items-center gap-1.5">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                      {animal.address || `${animal.latitude?.toFixed(4)}, ${animal.longitude?.toFixed(4)}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/map?focus=${animal.id}`} className="btn-secondary text-xs py-2 px-3">
                      📍 Map
                    </Link>
                  </div>
                </div>

                <p className="text-dark-300 leading-relaxed mb-6">{animal.description}</p>

                {/* Info Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                  {[
                    { label: 'Type', value: animal.animal_type, icon: getAnimalEmoji(animal.animal_type) },
                    { label: 'Gender', value: animal.gender === 'unknown' ? 'Unknown' : animal.gender, icon: animal.gender === 'male' ? '♂️' : animal.gender === 'female' ? '♀️' : '❓' },
                    { label: 'Size', value: animal.size, icon: '📏' },
                    { label: 'Age', value: animal.approx_age || 'Unknown', icon: '🎂' },
                    { label: 'Color', value: animal.color || 'Unknown', icon: '🎨' },
                    { label: 'Count', value: animal.animal_count, icon: '#️⃣' },
                    { label: 'Location', value: animal.indoor_outdoor === 'indoor' ? 'Indoor' : 'Outdoor', icon: animal.indoor_outdoor === 'indoor' ? '🏠' : '🌳' },
                    { label: 'Detail', value: animal.location_detail || '—', icon: '📌' },
                  ].map((item, i) => (
                    <div key={i} className="glass-card-light p-3">
                      <div className="text-xs text-dark-500 mb-0.5">{item.label}</div>
                      <div className="text-sm font-medium text-dark-200">
                        {item.icon} {typeof item.value === 'string' ? item.value.charAt(0).toUpperCase() + item.value.slice(1) : item.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Conditions */}
                {conditions.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-dark-300 mb-2">Condition</h3>
                    <div className="flex flex-wrap gap-2">
                      {conditions.map((cond, i) => (
                        <span key={i} className={`condition-tag condition-${cond.toLowerCase().replace(/\s+/g, '_').replace('needs_urgent_help', 'urgent')} text-sm py-1 px-3`}>
                          {cond}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reported by */}
                <div className="flex items-center gap-3 pt-4 border-t border-dark-700/50">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-paw-400/20 to-rescue-400/20 border border-dark-600/50 flex items-center justify-center text-sm font-bold text-paw-400">
                    {animal.reporter_name?.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-dark-200 flex items-center gap-1.5">
                      {animal.reporter_name}
                      {animal.reporter_role === 'ngo' && <span className="text-xs bg-rescue-500/15 text-rescue-400 px-1.5 py-0.5 rounded-md font-bold">NGO</span>}
                    </div>
                    <div className="text-xs text-dark-500">Reported {timeAgo(animal.created_at)} · ⭐ {animal.reporter_reputation} reputation</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Comment Section */}
            <div className="glass-card p-6">
              <h3 className="font-heading text-lg font-semibold mb-4">💬 Updates & Comments</h3>

              {user && (
                <form onSubmit={handleComment} className="mb-6">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder="Add an update or comment..."
                      className="input-field flex-1"
                    />
                    <button type="submit" disabled={submitting} className="btn-primary whitespace-nowrap">
                      {submitting ? '...' : 'Post'}
                    </button>
                  </div>
                </form>
              )}

              {updates.length > 0 ? (
                <div className="space-y-4">
                  {updates.map((update, i) => (
                    <div key={i} className="flex gap-3 group">
                      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-dark-700/50 flex items-center justify-center text-xs font-bold text-dark-400">
                        {update.user_name?.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-medium text-dark-200">{update.user_name}</span>
                          {update.user_role === 'ngo' && <span className="text-[10px] text-rescue-400 font-bold">NGO</span>}
                          <span className="text-[11px] text-dark-500">{timeAgo(update.created_at)}</span>
                        </div>
                        {update.update_type === 'status_change' ? (
                          <div className="text-sm text-dark-400">
                            <span className="text-paw-400">↗️</span> {update.message}
                            {update.old_status && update.new_status && (
                              <span className="ml-1 text-xs text-dark-500">
                                ({getStatusLabel(update.old_status)} → {getStatusLabel(update.new_status)})
                              </span>
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-dark-300">{update.message}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-dark-500 text-center py-6">No updates yet.</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Actions */}
            {user && (
              <div className="glass-card p-5">
                <h3 className="font-heading text-base font-semibold mb-4">🎯 Take Action</h3>
                <div className="space-y-2">
                  {animal.status === 'reported' && (
                    <button
                      onClick={() => handleStatusUpdate('volunteer_enroute')}
                      disabled={submitting}
                      className="w-full btn-primary py-3 text-sm justify-center"
                    >
                      🏃 I&apos;m going to check
                    </button>
                  )}
                  {animal.status === 'volunteer_enroute' && (
                    <button
                      onClick={() => handleStatusUpdate('rescued')}
                      disabled={submitting}
                      className="w-full btn-primary py-3 text-sm justify-center"
                    >
                      ✅ Mark as Rescued
                    </button>
                  )}
                  {animal.status === 'rescued' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate('fostered')}
                        disabled={submitting}
                        className="w-full btn-secondary py-3 text-sm justify-center"
                      >
                        🏠 Mark as Fostered
                      </button>
                      <button
                        onClick={() => handleStatusUpdate('available_adoption')}
                        disabled={submitting}
                        className="w-full btn-primary py-3 text-sm justify-center"
                      >
                        💚 Available for Adoption
                      </button>
                    </>
                  )}
                  {(animal.status === 'fostered' || animal.status === 'available_adoption') && (
                    <button
                      onClick={() => handleStatusUpdate('adopted')}
                      disabled={submitting}
                      className="w-full btn-primary py-3 text-sm justify-center bg-gradient-to-r from-rescue-500 to-rescue-600"
                    >
                      🎉 Mark as Adopted
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Rescue Timeline */}
            <div className="glass-card p-5">
              <h3 className="font-heading text-base font-semibold mb-4">📊 Rescue Timeline</h3>
              <div className="space-y-0">
                {statusFlow.map((step, i) => {
                  const isCompleted = i <= currentStepIndex;
                  const isCurrent = i === currentStepIndex;

                  return (
                    <div key={step.value} className="flex gap-3 relative">
                      {/* Line */}
                      {i < statusFlow.length - 1 && (
                        <div className={`absolute left-[15px] top-[32px] w-0.5 h-[calc(100%-8px)] ${
                          i < currentStepIndex ? 'bg-rescue-500' : 'bg-dark-700'
                        }`} />
                      )}
                      {/* Dot */}
                      <div className={`flex-shrink-0 w-[32px] h-[32px] rounded-full flex items-center justify-center z-10 ${
                        isCurrent ? 'bg-paw-500 ring-4 ring-paw-500/20' :
                        isCompleted ? 'bg-rescue-500' : 'bg-dark-700'
                      }`}>
                        {isCompleted ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                            <polyline points="20,6 9,17 4,12"/>
                          </svg>
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-dark-500" />
                        )}
                      </div>
                      {/* Label */}
                      <div className={`pb-6 pt-1 ${isCompleted ? 'text-dark-200' : 'text-dark-500'}`}>
                        <div className="text-sm font-medium">{step.label}</div>
                        {isCurrent && <div className="text-[11px] text-paw-400 mt-0.5">Current Status</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Info */}
            <div className="glass-card p-5">
              <h3 className="font-heading text-base font-semibold mb-3">ℹ️ Quick Info</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-dark-400">Verified</span>
                  <span className={animal.is_verified ? 'text-rescue-400 font-medium' : 'text-dark-500'}>
                    {animal.is_verified ? '✓ Yes' : 'Not yet'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-400">Report ID</span>
                  <span className="text-dark-300 font-mono text-xs">{animal.id?.slice(0, 8)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-400">Reported</span>
                  <span className="text-dark-300">{new Date(animal.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-400">Last updated</span>
                  <span className="text-dark-300">{timeAgo(animal.updated_at)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
