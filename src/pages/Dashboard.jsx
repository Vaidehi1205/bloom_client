import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../App';
import { useTranslation } from 'react-i18next';
import { Sparkles, Calendar, Utensils, Droplet, Activity, Moon, Smile, Heart, AlertTriangle, X } from 'lucide-react';
import { apiUrl } from '../api';

export default function Dashboard() {
  const { token, user } = useContext(AuthContext);
  const { t } = useTranslation();

  // Load States
  const [prediction, setPrediction] = useState(null);
  const [plan, setPlan] = useState(null);
  const [article, setArticle] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Daily Log Form State
  const [water, setWater] = useState(1500); // ml
  const [sleep, setSleep] = useState(7.5); // hours
  const [exercise, setExercise] = useState(false);
  const [mood, setMood] = useState('Neutral');
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [logSuccess, setLogSuccess] = useState(false);

  const moods = ['Happy', 'Energetic', 'Calm', 'Neutral', 'Tired', 'Sad', 'Stressed', 'Irritable'];
  const symptomList = ['Cramps', 'Bloating', 'Headache', 'Breast tenderness', 'Mood swings', 'Fatigue', 'Acne'];

  const fetchDashboardData = async () => {
    try {
      // 1. Fetch current predictions
      const predRes = await fetch(apiUrl('/api/predictions'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const predData = await predRes.json();
      setPrediction(predData);

      // 2. Fetch notifications
      const notifRes = await fetch(apiUrl('/api/notifications'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const notifData = await notifRes.json();
      setNotifications(notifData);

      // 3. Fetch current plan
      const planRes = await fetch(apiUrl('/api/plans/current'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const planData = await planRes.json();
      setPlan(planData.content || planData); // Handles database payload parsing

      // 4. Fetch profile snapshot
      try {
        const profileRes = await fetch(apiUrl('/api/profile'), {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setProfile(profileData);
        } else {
          setProfile(null);
        }
      } catch (profileErr) {
        console.error('Error fetching profile data:', profileErr);
        setProfile(null);
      }

      // 5. Fetch phase-aware article
      if (predData && predData.predicted_phase) {
        const artRes = await fetch(apiUrl(`/api/content-feed?phase=${predData.predicted_phase}`), {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (artRes.ok) {
          const artData = await artRes.json();
          setArticle(artData);
        }
      }
    } catch (err) {
      console.error('Error fetching dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  // Handle symptom select toggle
  const handleSymptomToggle = (symptom) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
    );
  };

  // Submit Daily Log
  const handleDailyLogSubmit = async (e) => {
    e.preventDefault();
    setLogSuccess(false);

    try {
      // Format symptoms for API (include a default medium severity)
      const symptomsPayload = selectedSymptoms.map(name => ({
        name,
        severity: name === 'Cramps' || name === 'Fatigue' ? 'severe' : 'medium' // simulate severe cramps to demonstrate triage alerts
      }));

      const todayStr = new Date().toISOString().split('T')[0];

      const res = await fetch(apiUrl('/api/daily-logs'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          date: todayStr,
          water_intake_ml: water,
          exercise_completed: exercise,
          sleep_hours: sleep,
          mood,
          symptoms: symptomsPayload
        })
      });

      if (res.ok) {
        setLogSuccess(true);
        setSelectedSymptoms([]);
        // Re-fetch notifications and predictions in case triage alerts were generated
        fetchDashboardData();
        setTimeout(() => setLogSuccess(false), 4000);
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.error || 'Failed to submit log.'}`);
      }
    } catch (err) {
      console.error('Failed to submit daily activity log:', err);
    }
  };

  // Dismiss notification
  const handleDismissNotification = async (id) => {
    try {
      await fetch(apiUrl(`/api/notifications/${id}`), {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error('Failed to dismiss notification:', err);
    }
  };

  // Helper colors for phases
  const getPhaseStyles = (phase) => {
    switch (phase?.toLowerCase()) {
      case 'menstrual':
        return { color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-200', text: 'Menstruation', desc: 'Rest & Recover' };
      case 'follicular':
        return { color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', text: 'Follicular Phase', desc: 'Rise & Plan' };
      case 'ovulation':
        return { color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-200', text: 'Ovulation', desc: 'Peak Power' };
      case 'luteal':
        return { color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-200', text: 'Luteal Phase', desc: 'Wind Down' };
      default:
        return { color: 'text-bloom-charcoal', bg: 'bg-bloom-peach', border: 'border-bloom-tan', text: 'Cycle Logged', desc: 'Wellness Tracking' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bloom-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-bloom-tan"></div>
      </div>
    );
  }

  const phaseMeta = getPhaseStyles(prediction?.predicted_phase);
  const medicalConditions = Array.isArray(profile?.medical_conditions)
    ? profile.medical_conditions.join(', ')
    : (profile?.medical_conditions || 'None');

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 space-y-8">
      
      {/* Header welcome row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('dashboard_welcome')}</h1>
          <p className="text-sm text-bloom-charcoal/70">Here is your customized cycle-sync daily summary.</p>
        </div>
        <Link to="/tracker" className="bloom-btn-secondary py-2 flex items-center gap-2 text-sm max-w-fit shadow-xs">
          <Calendar className="h-4.5 w-4.5" /> Log Period Dates
        </Link>
      </div>

      {/* Warning Triage Banner Notifications */}
      {notifications.length > 0 && (
        <div className="space-y-3">
          {notifications.map(notif => (
            <div 
              key={notif.id}
              className="bg-red-50 border border-red-200 rounded-3xl p-5 shadow-xs flex items-start justify-between gap-4 animate-fade-in"
            >
              <div className="flex gap-3">
                <AlertTriangle className="h-5.5 w-5.5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-red-800 uppercase tracking-wider">Health Notice</h4>
                  <p className="text-sm text-red-900 mt-1 leading-relaxed">{notif.message}</p>
                </div>
              </div>
              <button 
                onClick={() => handleDismissNotification(notif.id)}
                className="p-1 hover:bg-red-100 rounded-full transition-all text-red-700 focus:outline-none"
                aria-label="Dismiss Notice"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-[1.25fr_0.75fr] gap-6">
        <div className="bloom-card border border-bloom-tan/30">
          <div className="flex items-center justify-between pb-3 border-b border-bloom-tan/20 mb-4">
            <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60">Profile Snapshot</h3>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-bloom-charcoal/50">Personal details</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-2xl bg-white/60 border border-bloom-tan/20 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-bloom-charcoal/50">Age</p>
              <p className="mt-1 font-semibold text-bloom-charcoal">{profile?.age || '—'}</p>
            </div>
            <div className="rounded-2xl bg-white/60 border border-bloom-tan/20 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-bloom-charcoal/50">Height</p>
              <p className="mt-1 font-semibold text-bloom-charcoal">{profile?.height_cm ? `${profile.height_cm} cm` : '—'}</p>
            </div>
            <div className="rounded-2xl bg-white/60 border border-bloom-tan/20 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-bloom-charcoal/50">Weight</p>
              <p className="mt-1 font-semibold text-bloom-charcoal">{profile?.weight_kg ? `${profile.weight_kg} kg` : '—'}</p>
            </div>
            <div className="rounded-2xl bg-white/60 border border-bloom-tan/20 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-bloom-charcoal/50">Activity</p>
              <p className="mt-1 font-semibold text-bloom-charcoal">{profile?.activity_level || '—'}</p>
            </div>
            <div className="rounded-2xl bg-white/60 border border-bloom-tan/20 p-4 sm:col-span-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-bloom-charcoal/50">Dietary Preference</p>
              <p className="mt-1 font-semibold text-bloom-charcoal">{profile?.dietary_preference || '—'}</p>
            </div>
            <div className="rounded-2xl bg-white/60 border border-bloom-tan/20 p-4 sm:col-span-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-bloom-charcoal/50">Medical Conditions</p>
              <p className="mt-1 font-semibold text-bloom-charcoal">{medicalConditions}</p>
            </div>
          </div>

          {!profile && (
            <div className="mt-4 rounded-2xl border border-dashed border-bloom-tan/40 bg-white/50 p-4 text-sm text-bloom-charcoal/70">
              Complete onboarding to unlock your personal wellness profile and tailored insights.
            </div>
          )}
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid md:grid-cols-3 gap-8">
        
        {/* COL 1: Cycle Phase Ring */}
        <div className="bloom-card flex flex-col items-center justify-between text-center min-h-[380px]">
          <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 pb-3 border-b border-bloom-tan/20 w-full mb-4">
            {t('dashboard_phase')}
          </h3>

          {/* SVG Progress Ring */}
          <div className="relative w-48 h-48 flex items-center justify-center mb-4">
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="78"
                className="stroke-bloom-tan/25"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="96"
                cy="96"
                r="78"
                className={`stroke-current ${phaseMeta.color} transition-all duration-500`}
                strokeWidth="12"
                strokeDasharray={490}
                // Simulate cycle positions (e.g. Menstrual=20%, Follicular=45%, Ovulation=60%, Luteal=85%)
                strokeDashoffset={490 - (490 * (prediction?.predicted_phase === 'menstrual' ? 0.2 : prediction?.predicted_phase === 'follicular' ? 0.5 : prediction?.predicted_phase === 'ovulation' ? 0.65 : 0.85))}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="z-10 flex flex-col items-center gap-1">
              <span className="text-4xl select-none animate-pulse-ring">🌸</span>
              <span className={`font-bold text-lg leading-tight ${phaseMeta.color}`}>{phaseMeta.text}</span>
              <span className="text-[10px] uppercase font-bold text-bloom-charcoal/50 tracking-widest">{phaseMeta.desc}</span>
            </div>
          </div>

          <div className="bg-white/60 border border-bloom-tan/30 rounded-2xl p-4 w-full text-left space-y-1">
            <span className="text-[10px] font-bold text-bloom-charcoal/60 uppercase tracking-widest block">Projections</span>
            <p className="text-sm font-semibold">Next Period: {prediction?.predicted_next_period || 'Not calculated'}</p>
            <p className="text-xs text-bloom-charcoal/70">Calculated Confidence: {((prediction?.confidence || 0.5) * 100).toFixed(0)}%</p>
          </div>
        </div>

        {/* COL 2: Today's Plan Snapshot & Phase Article */}
        <div className="md:col-span-2 flex flex-col gap-8">
          
          {/* Today's Plan Preview */}
          <div className="bloom-card flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-bloom-tan/20 mb-4">
                <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 flex items-center gap-2">
                  <Utensils className="h-4 w-4" /> {t('dashboard_today_plan')}
                </h3>
                <Link to="/plan" className="text-xs font-bold text-bloom-charcoal/80 hover:underline decoration-bloom-tan">
                  View Full Week
                </Link>
              </div>

              {plan ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-3 bg-white/40 border border-bloom-tan/20 rounded-2xl p-4">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-bloom-charcoal/60">Nutrition Guide</h4>
                    <ul className="text-sm space-y-2">
                      <li><strong>Breakfast:</strong> {plan.diet?.breakfast || 'Loading meal...'}</li>
                      <li><strong>Lunch:</strong> {plan.diet?.lunch || 'Loading meal...'}</li>
                      <li><strong>Dinner:</strong> {plan.diet?.dinner || 'Loading meal...'}</li>
                    </ul>
                  </div>
                  <div className="space-y-3 bg-white/40 border border-bloom-tan/20 rounded-2xl p-4">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-bloom-charcoal/60">Workout Guide</h4>
                    <p className="text-sm">{plan.exercise?.notes || 'Loading exercise...'}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-bloom-charcoal/60 py-4 text-center">No plan details found. Please onboarding to build a plan.</p>
              )}
            </div>
            {plan && plan.disclaimer && (
              <span className="text-[10px] text-bloom-charcoal/50 leading-tight block mt-3 select-none italic text-center">
                * {plan.disclaimer}
              </span>
            )}
          </div>

          {/* Phase-Aware Article */}
          {article && (
            <div className="bloom-card bg-white border border-bloom-tan/40 flex flex-col sm:flex-row gap-6 items-center">
              {article.media_url && (
                <img 
                  src={article.media_url} 
                  alt={article.title}
                  className="w-full sm:w-32 h-32 object-cover rounded-2xl border border-bloom-tan/30 shrink-0 shadow-xs"
                />
              )}
              <div className="space-y-2">
                <span className="bloom-badge select-none">Cycle Article</span>
                <h4 className="font-bold text-lg text-bloom-charcoal leading-snug">{article.title}</h4>
                <p className="text-xs text-bloom-charcoal/80 leading-relaxed">{article.body}</p>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* ROW 3: Quick Daily Log */}
      <div className="bloom-card bg-white border border-bloom-tan/40">
        <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 pb-3 border-b border-bloom-tan/20 mb-6 flex items-center gap-2">
          <Activity className="h-4.5 w-4.5" /> {t('dashboard_quick_log')}
        </h3>

        {logSuccess && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-2xl mb-6 text-sm font-semibold animate-fade-in">
            Daily logs successfully saved! Triage Agent checks complete.
          </div>
        )}

        <form onSubmit={handleDailyLogSubmit} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
          
          {/* Hydration */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 flex items-center gap-1.5">
              <Droplet className="h-4.5 w-4.5 text-blue-500" /> Hydration (ml)
            </label>
            <div className="bg-bloom-bg/40 border border-bloom-tan/30 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between font-bold text-sm">
                <span>{water} ml</span>
                <span className="text-xs text-bloom-charcoal/50">Goal: 2000 ml</span>
              </div>
              <input
                type="range"
                min="500"
                max="3500"
                step="250"
                value={water}
                onChange={(e) => setWater(parseInt(e.target.value))}
                className="w-full h-1.5 bg-bloom-tan/50 rounded-lg appearance-none cursor-pointer accent-bloom-tan"
              />
            </div>
          </div>

          {/* Sleep */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 flex items-center gap-1.5">
              <Moon className="h-4.5 w-4.5 text-indigo-500" /> Sleep (Hours)
            </label>
            <div className="bg-bloom-bg/40 border border-bloom-tan/30 rounded-2xl p-4 flex items-center justify-between">
              <span className="text-sm font-bold">{sleep} hrs</span>
              <input
                type="number"
                min="3"
                max="18"
                step="0.5"
                required
                value={sleep}
                onChange={(e) => setSleep(parseFloat(e.target.value))}
                className="w-16 bg-white border border-bloom-tan/40 rounded-xl px-2 py-1.5 text-center text-sm font-semibold focus:outline-none"
              />
            </div>
          </div>

          {/* Exercise & Mood */}
          <div className="space-y-4">
            <div className="space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 flex items-center gap-1.5">
                <Activity className="h-4.5 w-4.5 text-green-600" /> Movement
              </label>
              <label className="bg-bloom-bg/40 border border-bloom-tan/30 rounded-2xl p-4 flex items-center gap-3 cursor-pointer text-sm font-semibold select-none">
                <input
                  type="checkbox"
                  checked={exercise}
                  onChange={(e) => setExercise(e.target.checked)}
                  className="rounded border-bloom-tan text-bloom-tan focus:ring-bloom-pink/50 h-5 w-5"
                />
                <span>Exercise Completed</span>
              </label>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 flex items-center gap-1.5">
                <Smile className="h-4.5 w-4.5 text-amber-500" /> Current Mood
              </label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full bg-bloom-bg/40 border border-bloom-tan/30 rounded-2xl px-4 py-3 text-sm focus:outline-none font-semibold cursor-pointer"
              >
                {moods.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Symptoms Checklist */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 flex items-center gap-1.5">
              <Heart className="h-4.5 w-4.5 text-bloom-pink" /> Symptoms Today
            </label>
            <div className="bg-bloom-bg/40 border border-bloom-tan/30 rounded-2xl p-4 max-h-36 overflow-y-auto space-y-1.5">
              {symptomList.map(s => {
                const checked = selectedSymptoms.includes(s);
                return (
                  <label key={s} className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleSymptomToggle(s)}
                      className="rounded border-bloom-tan text-bloom-tan focus:ring-bloom-pink/30 h-4 w-4"
                    />
                    <span className={checked ? 'font-bold' : ''}>{s}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <div className="sm:col-span-2 lg:col-span-4 flex justify-end pt-3 border-t border-bloom-tan/10">
            <button
              type="submit"
              className="bloom-btn-primary py-3 px-8 text-sm font-bold shadow-sm"
            >
              Save Daily Activity Log
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}
