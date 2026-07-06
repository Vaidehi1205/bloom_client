import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import { useTranslation } from 'react-i18next';
import { Sparkles, CheckCircle2, Circle, RefreshCw, AlertCircle } from 'lucide-react';
import { apiUrl } from '../api';

export default function PlanView() {
  const { token, user } = useContext(AuthContext);
  const { t } = useTranslation();

  // Plan Data States
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completedItems, setCompletedItems] = useState({});
  const [regenerating, setRegenerating] = useState(false);

  const fetchPlanData = async () => {
    try {
      const res = await fetch(apiUrl('/api/plans/current'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      // Handles parsing of database response
      const planContent = data.content || data;
      setPlan(planContent);

      // Load checkbox completions from localStorage
      if (data.id) {
        const key = `bloom_completions_${user.id}_${data.id}`;
        const savedCompletions = localStorage.getItem(key);
        if (savedCompletions) {
          setCompletedItems(JSON.parse(savedCompletions));
        } else {
          setCompletedItems({});
        }
      }
    } catch (err) {
      console.error('Failed to load wellness plan:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlanData();

    // Listen for AI chatbot event modifications (from ChatWidget)
    window.addEventListener('planUpdated', fetchPlanData);
    
    return () => {
      window.removeEventListener('planUpdated', fetchPlanData);
    };
  }, [token]);

  // Handle checking off items
  const toggleItemCompletion = (section, key) => {
    if (!plan || !plan.id) return; // Wait, plan has to have an ID or fallback
    
    const storageKey = `bloom_completions_${user.id}_${plan.id || 'default'}`;
    const itemKey = `${section}_${key}`;

    const newCompletions = {
      ...completedItems,
      [itemKey]: !completedItems[itemKey]
    };
    
    setCompletedItems(newCompletions);
    localStorage.setItem(storageKey, JSON.stringify(newCompletions));
  };

  // Re-plan manual trigger
  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await fetch(apiUrl('/api/plans/regenerate'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ adjustment_reason: 'User manually requested plan update' })
      });
      
      if (res.ok) {
        fetchPlanData();
      }
    } catch (err) {
      console.error('Failed to regenerate plan:', err);
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bloom-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-bloom-tan"></div>
      </div>
    );
  }

  // Construct workout list from plan format
  const workouts = plan?.exercise?.workouts || [
    { day: 'Monday', routine: 'Light low-impact cardio or walking (30 mins)' },
    { day: 'Wednesday', routine: 'Gentle yoga / slow flow stretching (30 mins)' },
    { day: 'Friday', routine: 'Bodyweight strength focus / core stability (20 mins)' }
  ];

  const nutritionList = plan?.diet ? [
    { label: 'Breakfast', content: plan.diet.breakfast },
    { label: 'Lunch', content: plan.diet.lunch },
    { label: 'Dinner', content: plan.diet.dinner },
    { label: 'Snack', content: plan.diet.snack },
  ] : [];

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 space-y-8">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('plan_title')}</h1>
          <p className="text-sm text-bloom-charcoal/70">Tailored workouts, nutrition adjustments, and cycle synchronization.</p>
        </div>
        <button
          onClick={handleRegenerate}
          disabled={regenerating}
          className="bloom-btn-secondary py-2 px-5 flex items-center gap-2 text-sm max-w-fit shadow-xs disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} />
          {regenerating ? 'Regenerating...' : 'Regenerate Plan'}
        </button>
      </div>

      {/* Adjust Nudge Banner */}
      <div className="bg-bloom-pink/30 border border-bloom-pink rounded-3xl p-5 shadow-xs flex items-start gap-3">
        <Sparkles className="h-5.5 w-5.5 text-bloom-charcoal/70 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-bloom-charcoal leading-relaxed">{t('plan_tip')}</p>
        </div>
      </div>

      {/* Grid Splits: Diet Checklist & Workout Checklist */}
      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Diet section */}
        <div className="bloom-card bg-white border border-bloom-tan/40">
          <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 pb-3 border-b border-bloom-tan/20 mb-6 uppercase">
            🍏 Nutrition Checklist (Daily Guidelines)
          </h3>

          {nutritionList.length > 0 ? (
            <div className="space-y-4">
              {nutritionList.map((nut, index) => {
                const itemKey = `diet_${index}`;
                const completed = !!completedItems[itemKey];

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => toggleItemCompletion('diet', index)}
                    className={`w-full border rounded-2xl p-4 flex items-start gap-4 text-left transition-all ${
                      completed 
                        ? 'bg-bloom-pink/20 border-bloom-pink/50 text-bloom-charcoal/70 line-through' 
                        : 'bg-bloom-bg/10 border-bloom-tan/20 hover:border-bloom-tan/50 hover:bg-bloom-bg/20'
                    }`}
                  >
                    <div className="shrink-0 mt-0.5">
                      {completed ? (
                        <CheckCircle2 className="h-5.5 w-5.5 text-bloom-charcoal" />
                      ) : (
                        <Circle className="h-5.5 w-5.5 text-bloom-tan" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-bloom-charcoal/60">{nut.label}</h4>
                      <p className="text-sm font-medium leading-relaxed">{nut.content}</p>
                    </div>
                  </button>
                );
              })}
              {plan?.diet?.hydration && (
                <div className="bg-bloom-peach/40 border border-bloom-tan/30 rounded-2xl p-4 mt-2">
                  <span className="text-[10px] font-bold text-bloom-charcoal/60 uppercase tracking-widest block">💧 Hydration Nudge</span>
                  <p className="text-xs font-semibold text-bloom-charcoal mt-1">{plan.diet.hydration}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-bloom-charcoal/60 text-center py-6">No diet guidelines available. Refresh or regenerate plan.</p>
          )}
        </div>

        {/* Workout section */}
        <div className="bloom-card bg-white border border-bloom-tan/40">
          <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 pb-3 border-b border-bloom-tan/20 mb-6 uppercase">
            🏋️ Workout Checklist (Weekly Schedule)
          </h3>

          <div className="space-y-4">
            {workouts.map((work, index) => {
              const itemKey = `workout_${index}`;
              const completed = !!completedItems[itemKey];

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => toggleItemCompletion('workout', index)}
                  className={`w-full border rounded-2xl p-4 flex items-start gap-4 text-left transition-all ${
                    completed 
                      ? 'bg-bloom-pink/20 border-bloom-pink/50 text-bloom-charcoal/70 line-through' 
                      : 'bg-bloom-bg/10 border-bloom-tan/20 hover:border-bloom-tan/50 hover:bg-bloom-bg/20'
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {completed ? (
                      <CheckCircle2 className="h-5.5 w-5.5 text-bloom-charcoal" />
                    ) : (
                      <Circle className="h-5.5 w-5.5 text-bloom-tan" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-bloom-charcoal/60">{work.day}</h4>
                    <p className="text-sm font-medium leading-relaxed">{work.routine}</p>
                  </div>
                </button>
              );
            })}
            
            {plan?.exercise?.notes && (
              <div className="bg-bloom-peach/40 border border-bloom-tan/30 rounded-2xl p-4 mt-2 flex items-start gap-2.5">
                <AlertCircle className="h-5 w-5 text-bloom-charcoal/70 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold text-bloom-charcoal/60 uppercase tracking-widest block">Workout Notes</span>
                  <p className="text-xs text-bloom-charcoal/90 mt-1 leading-relaxed">{plan.exercise.notes}</p>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
