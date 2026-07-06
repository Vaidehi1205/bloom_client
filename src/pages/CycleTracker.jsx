import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import { useTranslation } from 'react-i18next';
import { Calendar, Plus, Heart, AlertCircle, Trash2, CalendarDays } from 'lucide-react';

export default function CycleTracker() {
  const { token } = useContext(AuthContext);
  const { t } = useTranslation();

  // Data States
  const [cycleLogs, setCycleLogs] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form States
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [flow, setFlow] = useState('medium');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchCycleData = async () => {
    try {
      // 1. Fetch cycle logs
      const logsRes = await fetch('http://localhost:5000/api/cycle-logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const logsData = await logsRes.json();
      // Backend should return an array, but we harden the UI against unexpected shapes.
      if (Array.isArray(logsData)) {
        setCycleLogs(logsData);
      } else if (Array.isArray(logsData?.rows)) {
        setCycleLogs(logsData.rows);
      } else if (Array.isArray(logsData?.data)) {
        setCycleLogs(logsData.data);
      } else {
        setCycleLogs([]);
      }


      // 2. Fetch predictions
      const predRes = await fetch('http://localhost:5000/api/predictions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const predData = await predRes.json();
      setPrediction(predData);
    } catch (err) {
      console.error('Failed to load cycle tracking data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCycleData();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!startDate || !endDate) {
      setErrorMsg('Please specify both the period start date and end date.');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setErrorMsg('The start date cannot fall after the end date.');
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/cycle-logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          period_start: startDate,
          period_end: endDate,
          flow_intensity: flow,
          notes
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save cycle log.');

      setSuccessMsg('Cycle entry logged successfully!');
      setStartDate('');
      setEndDate('');
      setNotes('');
      fetchCycleData(); // Re-fetch to show new data and prediction updates
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  // Helper: calculate length of period in days
  const getDaysCount = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
    return diff;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bloom-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-bloom-tan"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 space-y-8">
      
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">{t('tracker_title')}</h1>
        <p className="text-sm text-bloom-charcoal/70">Review predictions and log period dates to calibrate the AI planners and triage engines.</p>
      </div>

      {/* Prediction Highlight Row */}
      {prediction && (
        <div className="bg-bloom-peach border border-bloom-tan/40 p-6 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="bg-bloom-pink p-3 rounded-full text-bloom-charcoal">
              <CalendarDays className="h-6 w-6 animate-pulse-ring" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-bloom-charcoal/60 tracking-wider">Predictor Agent Forecast</span>
              <h3 className="font-extrabold text-xl text-bloom-charcoal mt-0.5">
                {t('tracker_predicted')}{' '}
                <span className="text-bloom-charcoal underline decoration-bloom-pink decoration-3">
                  {prediction.predicted_next_period || 'Not calculated'}
                </span>
              </h3>
            </div>
          </div>
          <div className="bg-white/60 px-5 py-2.5 rounded-2xl border border-bloom-tan/20 text-sm font-semibold text-bloom-charcoal/80">
            Confidence: {((prediction.confidence || 0.5) * 100).toFixed(0)}%
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Left: Log Form */}
        <div className="bloom-card bg-white border border-bloom-tan/40 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 pb-3 border-b border-bloom-tan/20 mb-6 flex items-center gap-2">
              <Plus className="h-4.5 w-4.5 text-bloom-tan" /> Log a New Period Entry
            </h3>

            {successMsg && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-2xl mb-6 text-sm font-semibold">
                {successMsg}
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-6 text-sm flex items-start gap-2">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <p>{errorMsg}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Period Start</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-bloom-bg/40 border border-bloom-tan/30 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Period End</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-bloom-bg/40 border border-bloom-tan/30 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1.5">Flow Intensity</label>
                <div className="grid grid-cols-3 gap-3">
                  {['light', 'medium', 'heavy'].map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFlow(f)}
                      className={`px-4 py-2.5 rounded-xl border text-sm font-semibold capitalize transition-all ${
                        flow === f
                          ? 'bg-bloom-pink/60 border-bloom-tan text-bloom-charcoal shadow-xs'
                          : 'bg-bloom-bg/20 border-bloom-tan/20 hover:border-bloom-tan/50'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1">Symptoms / Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Mild cramps on day 1, higher bloating than usual."
                  rows="3"
                  className="w-full bg-bloom-bg/40 border border-bloom-tan/30 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bloom-btn-primary py-3.5 mt-2 font-bold shadow-sm"
              >
                Log Period Entry
              </button>

            </form>
          </div>
        </div>

        {/* Right: History Log */}
        <div className="bloom-card bg-white border border-bloom-tan/40">
          <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 pb-3 border-b border-bloom-tan/20 mb-6 flex items-center gap-2">
            <Calendar className="h-4.5 w-4.5 text-bloom-tan" /> History Timeline
          </h3>

          {cycleLogs.length === 0 ? (
            <div className="text-center py-12 text-bloom-charcoal/60">
              <span className="text-3xl block mb-2 select-none">🌸</span>
              <p className="text-sm">No period cycles logged yet. Enter your last period on the left to start tracking!</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2">
              {cycleLogs.map((log) => {
                const duration = getDaysCount(log.period_start, log.period_end);
                return (
                  <div 
                    key={log.id} 
                    className="border border-bloom-tan/30 bg-bloom-bg/10 rounded-2xl p-4 flex justify-between items-start gap-4 hover:bg-bloom-bg/25 transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-bloom-charcoal">
                          {new Date(log.period_start).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          {' '}&rarr;{' '}
                          {new Date(log.period_end).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span className="bg-bloom-pink/60 border border-bloom-pink px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase text-bloom-charcoal">
                          {log.flow_intensity} flow
                        </span>
                      </div>
                      <p className="text-xs text-bloom-charcoal/80 italic leading-relaxed">
                        {log.notes || 'No symptoms noted.'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-lg font-extrabold text-bloom-charcoal">{duration}</span>
                      <span className="text-[10px] uppercase font-bold text-bloom-charcoal/50 block">Days</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
