import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { ArrowLeft, ArrowRight, Sparkles, Check, Heart, Loader2 } from 'lucide-react';

export default function OnboardingFlow() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  // Multi-step State
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [planSummary, setPlanSummary] = useState(null);

  // Form Fields State
  const [age, setAge] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  
  const [activityLevel, setActivityLevel] = useState('moderately active');
  const [dietaryPreference, setDietaryPreference] = useState('none');
  
  const [conditions, setConditions] = useState([]);
  const [lastPeriodStart, setLastPeriodStart] = useState('');
  const [periodDuration, setPeriodDuration] = useState('5');
  const [flowIntensity, setFlowIntensity] = useState('medium');

  const stepCount = 4;

  const handleConditionToggle = (cond) => {
    setConditions(prev => 
      prev.includes(cond) ? prev.filter(c => c !== cond) : [...prev, cond]
    );
  };

  const nextStep = () => {
    // Basic step validation
    if (step === 1 && (!age || !heightCm || !weightKg)) {
      alert('Please fill out age, height, and weight to proceed.');
      return;
    }
    if (step === 3 && (!lastPeriodStart || !periodDuration)) {
      alert('Please provide your cycle start date and average duration.');
      return;
    }
    setStep(prev => Math.min(prev + 1, stepCount));
  };

  const prevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleOnboardingSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Submit Profile to PUT /api/profile with trigger_plan=true
      const profileRes = await fetch('http://localhost:5000/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          age,
          height_cm: heightCm,
          weight_kg: weightKg,
          activity_level: activityLevel,
          dietary_preference: dietaryPreference,
          medical_conditions: conditions,
          trigger_plan: true
        })
      });

      const profileData = await profileRes.json();
      if (!profileRes.ok) throw new Error(profileData.error || 'Failed to submit profile.');

      // 2. Submit initial Cycle Log to POST /api/cycle-logs
      // Calculate end date based on duration
      const startDate = new Date(lastPeriodStart);
      const endDate = new Date(startDate.getTime());
      endDate.setDate(endDate.getDate() + parseInt(periodDuration) - 1);
      const periodEndStr = endDate.toISOString().split('T')[0];

      const cycleRes = await fetch('http://localhost:5000/api/cycle-logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          period_start: lastPeriodStart,
          period_end: periodEndStr,
          flow_intensity: flowIntensity,
          notes: 'Logged during initial onboarding.'
        })
      });

      const cycleData = await cycleRes.json();
      if (!cycleRes.ok) throw new Error(cycleData.error || 'Failed to record initial cycle log.');

      // 3. Show resulting plan summary instead of immediately redirecting
      if (profileData.plan) {
        setPlanSummary(profileData.plan);
      } else {
        // Fallback if plan failed to generate
        navigate('/dashboard');
      }
    } catch (err) {
      alert(`Onboarding Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Render plan summary overlay card
  if (planSummary) {
    return (
      <div className="max-w-2xl mx-auto my-12 px-6">
        <div className="bg-white border border-bloom-tan rounded-3xl p-8 shadow-md text-center flex flex-col items-center gap-6 animate-fade-in">
          <div className="bg-bloom-pink p-4 rounded-full">
            <Sparkles className="h-8 w-8 text-bloom-charcoal animate-pulse-ring" />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold">Your Wellness Plan is Ready!</h2>
            <p className="text-sm text-bloom-charcoal/70 mt-1.5">Our Planner Agent has analyzed your biological details and designed a personalized plan matching your current cycle phase.</p>
          </div>

          <div className="w-full bg-bloom-bg/40 border border-bloom-tan/30 rounded-3xl p-6 text-left space-y-4">
            <div>
              <h4 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 mb-2">🍽️ Dietary Guideline Preview</h4>
              <div className="text-sm space-y-1.5 text-bloom-charcoal/90">
                <p><strong>Breakfast:</strong> {planSummary.diet?.breakfast}</p>
                <p><strong>Lunch:</strong> {planSummary.diet?.lunch}</p>
                <p><strong>Dinner:</strong> {planSummary.diet?.dinner}</p>
              </div>
            </div>
            <div className="h-px bg-bloom-tan/20"></div>
            <div>
              <h4 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 mb-2">🏋️ Workout Focus</h4>
              <p className="text-sm text-bloom-charcoal/90">{planSummary.exercise?.notes || 'Stretching and low-impact movement tailored to your phase.'}</p>
            </div>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="bloom-btn-primary w-full py-4 text-md font-bold shadow-md hover:scale-[1.02]"
          >
            Go to My Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto my-12 px-6">
      
      {/* Progress Bar Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-bold text-bloom-charcoal/70 uppercase tracking-widest mb-2">
          <span>Onboarding Progress</span>
          <span>Step {step} of {stepCount}</span>
        </div>
        <div className="w-full h-2 bg-bloom-peach/70 rounded-full overflow-hidden border border-bloom-tan/20">
          <div 
            className="h-full bg-bloom-tan transition-all duration-300"
            style={{ width: `${(step / stepCount) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-white border border-bloom-tan/40 p-8 rounded-3xl shadow-sm">
        <form onSubmit={handleOnboardingSubmit} className="space-y-6">
          
          {/* STEP 1: Biometrics */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h3 className="text-2xl font-bold text-bloom-charcoal mb-1">Biological Metrics</h3>
                <p className="text-xs text-bloom-charcoal/65">We use these details to pre-configure calorie goals and exercise thresholds.</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Age</label>
                  <input
                    type="number"
                    min="10"
                    max="90"
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 26"
                    className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    min="100"
                    max="250"
                    required
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="e.g. 165"
                    className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    min="30"
                    max="200"
                    required
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="e.g. 60"
                    className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Lifestyle & Diet */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h3 className="text-2xl font-bold text-bloom-charcoal mb-1">Lifestyle & Diet</h3>
                <p className="text-xs text-bloom-charcoal/65">Syncing with your workout capacity and diet rules.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1.5">Activity Level</label>
                  <select
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value)}
                    className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                  >
                    <option value="sedentary">Sedentary (Little/no exercise)</option>
                    <option value="lightly active">Lightly Active (Gentle movement 1-2x/week)</option>
                    <option value="moderately active">Moderately Active (Exercise 3-4x/week)</option>
                    <option value="very active">Very Active (Heavy sports or workouts daily)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1.5">Dietary Preference</label>
                  <select
                    value={dietaryPreference}
                    onChange={(e) => setDietaryPreference(e.target.value)}
                    className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                  >
                    <option value="none">No specific diet restrictions</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="keto">Keto (Low-carb)</option>
                    <option value="gluten free">Gluten Free</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Medical Conditions */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h3 className="text-2xl font-bold text-bloom-charcoal mb-1">Medical Conditions</h3>
                <p className="text-xs text-bloom-charcoal/65">Choose conditions to guide our AI recommendations safely. Select all that apply.</p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                {['Endometriosis', 'PCOS', 'Fibroids', 'Adenomyosis', 'Hypothyroidism', 'None'].map((cond) => {
                  const selected = conditions.includes(cond);
                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => handleConditionToggle(cond)}
                      className={`px-4 py-3 text-sm font-semibold rounded-2xl border text-left flex items-center justify-between transition-all ${
                        selected 
                          ? 'bg-bloom-pink/60 border-bloom-tan text-bloom-charcoal shadow-sm'
                          : 'bg-bloom-bg/25 border-bloom-tan/20 hover:border-bloom-tan/50 text-bloom-charcoal/80'
                      }`}
                    >
                      <span>{cond}</span>
                      {selected && <Check className="h-4.5 w-4.5 text-bloom-charcoal" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: Cycle History */}
          {step === 4 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h3 className="text-2xl font-bold text-bloom-charcoal mb-1">Cycle History</h3>
                <p className="text-xs text-bloom-charcoal/65">Provide dates to seed our Predictor Agent calculations immediately.</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Last Period Start Date</label>
                  <input
                    type="date"
                    required
                    value={lastPeriodStart}
                    onChange={(e) => setLastPeriodStart(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Average Period Duration (Days)</label>
                  <input
                    type="number"
                    min="2"
                    max="10"
                    required
                    value={periodDuration}
                    onChange={(e) => setPeriodDuration(e.target.value)}
                    placeholder="e.g. 5"
                    className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1.5">Typical Flow Intensity</label>
                  <select
                    value={flowIntensity}
                    onChange={(e) => setFlowIntensity(e.target.value)}
                    className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                  >
                    <option value="light">Light</option>
                    <option value="medium">Medium</option>
                    <option value="heavy">Heavy</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-bloom-tan/20">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="flex items-center gap-1.5 text-sm font-semibold text-bloom-charcoal/80 hover:text-bloom-charcoal hover:bg-bloom-pink/20 px-4 py-2 rounded-full border border-bloom-tan/30 transition-all"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            ) : (
              <div></div> // spacer
            )}

            {step < stepCount ? (
              <button
                type="button"
                onClick={nextStep}
                className="bloom-btn-primary py-2.5 px-6 text-sm flex items-center gap-1.5 hover:scale-102"
              >
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="bloom-btn-primary py-2.5 px-8 text-sm flex items-center gap-1.5 hover:scale-102 font-bold disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    Generating Plan...
                  </>
                ) : (
                  <>
                    Complete <Sparkles className="h-4.5 w-4.5" />
                  </>
                )}
              </button>
            )}
          </div>

        </form>
      </div>
    </div>
  );
}
