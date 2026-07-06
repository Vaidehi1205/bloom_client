import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../App';
import { User, Heart, Activity, Utensils, AlertCircle, Loader2 } from 'lucide-react';
import { apiUrl } from '../api';




export default function ProfilePage() {
  const { token, user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [age, setAge] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [activityLevel, setActivityLevel] = useState('moderately active');
  const [dietaryPreference, setDietaryPreference] = useState('none');
  const [medicalConditions, setMedicalConditions] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(apiUrl('/api/profile'), {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
          setAge(data.age || '');
          setHeightCm(data.height_cm || '');
          setWeightKg(data.weight_kg || '');
          setActivityLevel(data.activity_level || 'moderately active');
          setDietaryPreference(data.dietary_preference || 'none');
          setMedicalConditions(Array.isArray(data.medical_conditions) ? data.medical_conditions.join(', ') : (data.medical_conditions || ''));
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      }
      setLoading(false);
    };

    loadProfile();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!token) {
      setMessage('You need to be signed in to save your profile.');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const res = await fetch(apiUrl('/api/profile'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          age,
          height_cm: heightCm,
          weight_kg: weightKg,
          activity_level: activityLevel,
          dietary_preference: dietaryPreference,
          medical_conditions: medicalConditions.split(',').map(item => item.trim()).filter(Boolean)
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to save profile.');
      }

      setProfile({
        age: Number(age),
        height_cm: Number(heightCm),
        weight_kg: Number(weightKg),
        activity_level: activityLevel,
        dietary_preference: dietaryPreference,
        medical_conditions: medicalConditions.split(',').map(item => item.trim()).filter(Boolean)
      });
      setMessage('Profile saved successfully.');
    } catch (err) {
      setMessage(err.message || 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bloom-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-bloom-tan"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="bg-white border border-bloom-tan/40 rounded-3xl shadow-sm overflow-hidden">
        <div className="bg-bloom-peach/60 p-8 border-b border-bloom-tan/20">
          <div className="flex items-center gap-3">
            <div className="bg-bloom-pink p-3 rounded-full">
              <User className="h-6 w-6 text-bloom-charcoal" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold">Your Profile</h1>
              <p className="text-sm text-bloom-charcoal/70">Manage your personal wellness details and health preferences.</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="p-8 grid lg:grid-cols-[1.1fr_0.9fr] gap-8">
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Age</label>
                <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Height (cm)</label>
                <input type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Weight (kg)</label>
                <input type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Activity Level</label>
                <select value={activityLevel} onChange={(e) => setActivityLevel(e.target.value)} className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm">
                  <option value="sedentary">Sedentary</option>
                  <option value="lightly active">Lightly Active</option>
                  <option value="moderately active">Moderately Active</option>
                  <option value="very active">Very Active</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Dietary Preference</label>
              <select value={dietaryPreference} onChange={(e) => setDietaryPreference(e.target.value)} className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm">
                <option value="none">No specific diet restrictions</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="keto">Keto</option>
                <option value="gluten free">Gluten Free</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Medical Conditions</label>
              <textarea value={medicalConditions} onChange={(e) => setMedicalConditions(e.target.value)} placeholder="e.g. PCOS, Endometriosis" className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm min-h-[96px]" />
            </div>

            <button type="submit" disabled={saving} className="bloom-btn-primary px-6 py-3 flex items-center gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className="h-4 w-4" />}
              Save Profile
            </button>

            {message && (
              <div className="flex items-start gap-2 rounded-2xl border border-bloom-tan/30 bg-bloom-bg/40 px-4 py-3 text-sm text-bloom-charcoal/80">
                <AlertCircle className="h-4 w-4 mt-0.5" />
                <span>{message}</span>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-bloom-tan/20 bg-bloom-bg/30 p-5">
              <div className="flex items-center gap-2 mb-3">
                <Activity className="h-5 w-5 text-bloom-charcoal" />
                <h2 className="font-bold">Health Snapshot</h2>
              </div>
              <div className="space-y-2 text-sm text-bloom-charcoal/80">
                <p><strong>Age:</strong> {profile?.age || '—'}</p>
                <p><strong>Height:</strong> {profile?.height_cm ? `${profile.height_cm} cm` : '—'}</p>
                <p><strong>Weight:</strong> {profile?.weight_kg ? `${profile.weight_kg} kg` : '—'}</p>
                <p><strong>Activity:</strong> {profile?.activity_level || '—'}</p>
                <p><strong>Diet:</strong> {profile?.dietary_preference || '—'}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-bloom-tan/20 bg-bloom-bg/30 p-5">
              <div className="flex items-center gap-2 mb-3">
                <Utensils className="h-5 w-5 text-bloom-charcoal" />
                <h2 className="font-bold">Your Preferences</h2>
              </div>
              <p className="text-sm text-bloom-charcoal/80">
                Keep this page updated so Bloom can personalize your wellness guidance and meal planning.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
} 
