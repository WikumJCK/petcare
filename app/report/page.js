'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import dynamic from 'next/dynamic';

const LocationPicker = dynamic(() => import('@/components/LocationPicker'), { ssr: false });

export default function ReportPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const [form, setForm] = useState({
    animal_type: 'dog',
    breed: '',
    approx_age: '',
    gender: 'unknown',
    color: '',
    size: 'medium',
    animal_count: 1,
    status: 'reported',
    condition_injured: false,
    condition_sick: false,
    condition_hungry: false,
    condition_pregnant: false,
    condition_with_babies: false,
    condition_aggressive: false,
    condition_friendly: false,
    condition_urgent: false,
    latitude: 0,
    longitude: 0,
    address: '',
    indoor_outdoor: 'outdoor',
    location_detail: '',
    description: '',
    images: [],
  });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          setForm(f => ({
            ...f,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          }));
        },
        () => {}
      );
    }
  }, []);

  const updateForm = (key, value) => {
    setForm(f => ({ ...f, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      router.push('/login?redirect=/report');
      return;
    }

    if (!form.latitude || !form.longitude) {
      alert('Please set a location on the map');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/animals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (res.ok) {
        router.push(`/animals/${data.animal.id}`);
      } else {
        alert(data.error || 'Failed to create report');
      }
    } catch (err) {
      alert('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const animalTypes = [
    { value: 'dog', emoji: '🐕', label: 'Dog' },
    { value: 'cat', emoji: '🐈', label: 'Cat' },
    { value: 'bird', emoji: '🐦', label: 'Bird' },
    { value: 'rabbit', emoji: '🐇', label: 'Rabbit' },
    { value: 'cow', emoji: '🐄', label: 'Cow' },
    { value: 'other', emoji: '🐾', label: 'Other' },
  ];

  const conditions = [
    { key: 'condition_injured', emoji: '🤕', label: 'Injured' },
    { key: 'condition_sick', emoji: '🤒', label: 'Sick' },
    { key: 'condition_hungry', emoji: '🍽️', label: 'Hungry' },
    { key: 'condition_pregnant', emoji: '🤰', label: 'Pregnant' },
    { key: 'condition_with_babies', emoji: '👶', label: 'With babies' },
    { key: 'condition_aggressive', emoji: '⚠️', label: 'Aggressive' },
    { key: 'condition_friendly', emoji: '💛', label: 'Friendly' },
    { key: 'condition_urgent', emoji: '🚨', label: 'Needs urgent help' },
  ];

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold mb-2">
            📢 Report a <span className="gradient-text">Stray Animal</span>
          </h1>
          <p className="text-dark-400">
            Help an animal in need. Your report will alert nearby rescuers and volunteers.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[
            { num: 1, label: 'Animal Info' },
            { num: 2, label: 'Condition' },
            { num: 3, label: 'Location' },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                onClick={() => setStep(s.num)}
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
                  step === s.num ? 'bg-paw-500 text-white shadow-lg shadow-paw-500/20' :
                  step > s.num ? 'bg-rescue-500/20 text-rescue-400' : 'bg-dark-700 text-dark-400'
                }`}
              >
                {step > s.num ? '✓' : s.num}
              </button>
              <span className={`text-xs font-medium hidden sm:inline ${step === s.num ? 'text-paw-400' : 'text-dark-500'}`}>
                {s.label}
              </span>
              {i < 2 && <div className={`w-12 h-0.5 ${step > s.num ? 'bg-rescue-500/40' : 'bg-dark-700'}`} />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Animal Info */}
          {step === 1 && (
            <div className="glass-card p-6 sm:p-8 slide-up">
              <h2 className="font-heading text-xl font-semibold mb-6">🐾 Animal Information</h2>

              {/* Animal Type */}
              <div className="mb-6">
                <label className="text-sm font-medium text-dark-300 block mb-2">Animal Type *</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {animalTypes.map(type => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => updateForm('animal_type', type.value)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        form.animal_type === type.value
                          ? 'border-paw-500 bg-paw-500/10 shadow-lg shadow-paw-500/10'
                          : 'border-dark-700 bg-dark-800/50 hover:border-dark-600'
                      }`}
                    >
                      <div className="text-2xl mb-1">{type.emoji}</div>
                      <div className="text-xs font-medium">{type.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Status */}
              <div className="mb-6">
                <label className="text-sm font-medium text-dark-300 block mb-2">Ownership State *</label>
                <select value={form.status} onChange={e => updateForm('status', e.target.value)} className="input-field">
                  <option value="reported">Stray — Needs help</option>
                  <option value="lost">Lost pet — Owner searching</option>
                  <option value="found">Found pet — Owner unknown</option>
                  <option value="available_adoption">Available for adoption</option>
                </select>
              </div>

              {/* Details row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-dark-300 block mb-1.5">Breed (optional)</label>
                  <input type="text" value={form.breed} onChange={e => updateForm('breed', e.target.value)} placeholder="e.g. Indian Pariah, Tabby..." className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-300 block mb-1.5">Approximate Age</label>
                  <input type="text" value={form.approx_age} onChange={e => updateForm('approx_age', e.target.value)} placeholder="e.g. ~2 years, ~3 months" className="input-field" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-dark-300 block mb-1.5">Gender</label>
                  <select value={form.gender} onChange={e => updateForm('gender', e.target.value)} className="input-field">
                    <option value="unknown">Unknown</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-300 block mb-1.5">Color</label>
                  <input type="text" value={form.color} onChange={e => updateForm('color', e.target.value)} placeholder="e.g. Brown, Black..." className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-300 block mb-1.5">Size</label>
                  <select value={form.size} onChange={e => updateForm('size', e.target.value)} className="input-field">
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                  </select>
                </div>
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-dark-300 block mb-1.5">Number of Animals</label>
                <input type="number" min="1" max="50" value={form.animal_count} onChange={e => updateForm('animal_count', parseInt(e.target.value) || 1)} className="input-field w-32" />
              </div>

              <div className="flex justify-end">
                <button type="button" onClick={() => setStep(2)} className="btn-primary px-8">
                  Next: Condition →
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Condition */}
          {step === 2 && (
            <div className="glass-card p-6 sm:p-8 slide-up">
              <h2 className="font-heading text-xl font-semibold mb-6">🏥 Animal Condition</h2>

              <div className="mb-6">
                <label className="text-sm font-medium text-dark-300 block mb-3">Select all that apply:</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {conditions.map(cond => (
                    <button
                      key={cond.key}
                      type="button"
                      onClick={() => updateForm(cond.key, !form[cond.key])}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        form[cond.key]
                          ? cond.key === 'condition_urgent' || cond.key === 'condition_injured'
                            ? 'border-danger-500 bg-danger-500/10'
                            : cond.key === 'condition_friendly'
                            ? 'border-rescue-500 bg-rescue-500/10'
                            : 'border-paw-500 bg-paw-500/10'
                          : 'border-dark-700 bg-dark-800/50 hover:border-dark-600'
                      }`}
                    >
                      <div className="text-xl mb-1">{cond.emoji}</div>
                      <div className="text-xs font-medium">{cond.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-dark-300 block mb-1.5">Description *</label>
                <textarea
                  value={form.description}
                  onChange={e => updateForm('description', e.target.value)}
                  placeholder="Describe the animal's situation, appearance, and any other relevant details..."
                  rows={4}
                  className="input-field resize-none"
                  required
                />
              </div>

              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary">
                  ← Back
                </button>
                <button type="button" onClick={() => setStep(3)} className="btn-primary px-8">
                  Next: Location →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Location */}
          {step === 3 && (
            <div className="glass-card p-6 sm:p-8 slide-up">
              <h2 className="font-heading text-xl font-semibold mb-6">📍 Location Details</h2>

              {/* Map Picker */}
              <div className="mb-6">
                <label className="text-sm font-medium text-dark-300 block mb-2">Pin Location on Map *</label>
                <div className="h-64 sm:h-80 rounded-xl overflow-hidden border border-dark-700">
                  <LocationPicker
                    lat={form.latitude}
                    lng={form.longitude}
                    onLocationChange={(lat, lng) => {
                      updateForm('latitude', lat);
                      updateForm('longitude', lng);
                    }}
                  />
                </div>
                {form.latitude > 0 && (
                  <p className="text-xs text-dark-500 mt-2">
                    📍 {form.latitude.toFixed(6)}, {form.longitude.toFixed(6)}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-dark-300 block mb-1.5">Address / Landmark</label>
                  <input type="text" value={form.address} onChange={e => updateForm('address', e.target.value)} placeholder="e.g. Near MG Road bus stop..." className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-300 block mb-1.5">Indoor / Outdoor</label>
                  <select value={form.indoor_outdoor} onChange={e => updateForm('indoor_outdoor', e.target.value)} className="input-field">
                    <option value="outdoor">Outdoor</option>
                    <option value="indoor">Indoor</option>
                  </select>
                </div>
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-dark-300 block mb-1.5">Location Detail</label>
                <select value={form.location_detail} onChange={e => updateForm('location_detail', e.target.value)} className="input-field">
                  <option value="">Select...</option>
                  {form.indoor_outdoor === 'outdoor' ? (
                    <>
                      <option value="Roadside">Roadside</option>
                      <option value="Park">Park</option>
                      <option value="Beach">Beach</option>
                      <option value="Temple">Temple</option>
                      <option value="Market">Market</option>
                      <option value="Construction site">Construction site</option>
                      <option value="Near dumpster">Near dumpster</option>
                      <option value="Other outdoor">Other outdoor location</option>
                    </>
                  ) : (
                    <>
                      <option value="Temporary foster home">Temporary foster home</option>
                      <option value="Shelter">Shelter</option>
                      <option value="Private home">Private home</option>
                      <option value="Vet clinic">Vet clinic</option>
                      <option value="Other indoor">Other indoor location</option>
                    </>
                  )}
                </select>
              </div>

              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary">
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary px-10 py-3 text-base shadow-lg shadow-paw-500/25"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Submitting...
                    </span>
                  ) : (
                    '📢 Submit Report'
                  )}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Login prompt */}
        {!user && (
          <div className="text-center mt-6 glass-card-light p-4">
            <p className="text-sm text-dark-400">
              You need to{' '}
              <a href="/login?redirect=/report" className="text-paw-400 font-medium hover:underline">sign in</a>
              {' '}or{' '}
              <a href="/register" className="text-paw-400 font-medium hover:underline">create an account</a>
              {' '}to submit a report.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
