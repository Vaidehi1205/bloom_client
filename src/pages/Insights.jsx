import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import { useTranslation } from 'react-i18next';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, 
  BarChart, Bar, LineChart, Line, Legend 
} from 'recharts';
import { Sparkles, Moon, Smile, Heart, TrendingUp } from 'lucide-react';

export default function Insights() {
  const { token } = useContext(AuthContext);
  const { t } = useTranslation();

  // Data States
  const [data, setData] = useState(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/insights?days=${days}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const resData = await res.json();
      setData(resData);
    } catch (err) {
      console.error('Failed to load insights trends:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [token, days]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bloom-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-bloom-tan"></div>
      </div>
    );
  }

  // Fallbacks if data empty
  const sleepData = data?.sleepTrend || [];
  const moodData = data?.moodTrend || [];
  const symptomData = data?.symptomFrequency || [];
  const exerciseData = data?.exerciseHistory || [];

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 space-y-8 animate-fade-in">
      
      {/* Header and Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('insights_title')}</h1>
          <p className="text-sm text-bloom-charcoal/70">Visualize lifestyle factors synced against cycle symptom reports.</p>
        </div>
        
        {/* Toggle Range */}
        <div className="flex bg-bloom-peach/60 border border-bloom-tan/40 rounded-full p-1 self-start sm:self-auto shadow-xs">
          <button
            onClick={() => setDays(30)}
            className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all ${
              days === 30 ? 'bg-bloom-tan text-bloom-charcoal' : 'text-bloom-charcoal/70 hover:text-bloom-charcoal'
            }`}
          >
            30 Days
          </button>
          <button
            onClick={() => setDays(90)}
            className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all ${
              days === 90 ? 'bg-bloom-tan text-bloom-charcoal' : 'text-bloom-charcoal/70 hover:text-bloom-charcoal'
            }`}
          >
            90 Days
          </button>
        </div>
      </div>

      {/* Correlation Nudge box */}
      {data && data.correlationCallout && (
        <div className="bg-bloom-peach border border-bloom-tan/40 rounded-3xl p-6 shadow-xs flex items-start gap-4">
          <Sparkles className="h-6 w-6 text-bloom-charcoal/70 shrink-0 mt-0.5 animate-pulse-ring" />
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-bloom-charcoal/60 tracking-wider">Correlation Insights</span>
            <p className="text-sm font-semibold text-bloom-charcoal leading-relaxed">{data.correlationCallout}</p>
          </div>
        </div>
      )}

      {/* Analytics Charts Grid */}
      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Sleep Chart */}
        <div className="bloom-card bg-white border border-bloom-tan/40 flex flex-col h-[350px]">
          <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 pb-3 border-b border-bloom-tan/20 mb-4 flex items-center gap-1.5">
            <Moon className="h-4.5 w-4.5 text-indigo-500" /> Sleep Duration (Hours)
          </h3>
          {sleepData.length === 0 ? (
            <div className="flex-grow flex items-center justify-center text-sm text-bloom-charcoal/50">
              Not enough logs found. Submit daily activity logs to populate chart.
            </div>
          ) : (
            <div className="flex-grow w-full h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sleepData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FFD6BA" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#FFD6BA" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1E3DA" />
                  <XAxis dataKey="date" stroke="#2B2523" fontSize={10} />
                  <YAxis domain={[0, 12]} stroke="#2B2523" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#FFE8CD', borderRadius: '12px', border: '1px solid #FFD6BA' }} />
                  <Area type="monotone" dataKey="sleep" stroke="#FFD6BA" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSleep)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Mood Chart */}
        <div className="bloom-card bg-white border border-bloom-tan/40 flex flex-col h-[350px]">
          <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 pb-3 border-b border-bloom-tan/20 mb-4 flex items-center gap-1.5">
            <Smile className="h-4.5 w-4.5 text-amber-500" /> Mood Rating Timeline
          </h3>
          {moodData.length === 0 ? (
            <div className="flex-grow flex items-center justify-center text-sm text-bloom-charcoal/50">
              Not enough logs found. Submit daily activity logs to populate chart.
            </div>
          ) : (
            <div className="flex-grow w-full h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={moodData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1E3DA" />
                  <XAxis dataKey="date" stroke="#2B2523" fontSize={10} />
                  <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} stroke="#2B2523" fontSize={10} />
                  {/* Custom tooltip displaying text label along with numeric score */}
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#FFE8CD', borderRadius: '12px', border: '1px solid #FFD6BA' }}
                    formatter={(value, name, props) => [`Score: ${value} (${props.payload.moodLabel})`, 'Mood']}
                  />
                  <Line type="monotone" dataKey="mood" stroke="#FFDCDC" strokeWidth={3.5} activeDot={{ r: 6 }} dot={{ r: 3, fill: '#FFDCDC' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Symptom Frequency Bar Chart */}
        <div className="bloom-card bg-white border border-bloom-tan/40 flex flex-col h-[350px]">
          <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 pb-3 border-b border-bloom-tan/20 mb-4 flex items-center gap-1.5">
            <Heart className="h-4.5 w-4.5 text-bloom-pink" /> Symptom Frequency Reports
          </h3>
          {symptomData.length === 0 ? (
            <div className="flex-grow flex items-center justify-center text-sm text-bloom-charcoal/50">
              No symptoms logged recently.
            </div>
          ) : (
            <div className="flex-grow w-full h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={symptomData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1E3DA" />
                  <XAxis dataKey="name" stroke="#2B2523" fontSize={10} />
                  <YAxis stroke="#2B2523" fontSize={10} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#FFE8CD', borderRadius: '12px', border: '1px solid #FFD6BA' }} />
                  <Bar dataKey="count" fill="#FFDCDC" radius={[10, 10, 0, 0]} border="1px solid #FFD6BA" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Exercise Adherence History */}
        <div className="bloom-card bg-white border border-bloom-tan/40 flex flex-col h-[350px]">
          <h3 className="font-bold text-xs uppercase tracking-widest text-bloom-charcoal/60 pb-3 border-b border-bloom-tan/20 mb-4 flex items-center gap-1.5">
            <TrendingUp className="h-4.5 w-4.5 text-green-600" /> Movement Adherence
          </h3>
          <div className="flex-grow flex flex-col justify-between p-2">
            <div className="flex items-center justify-between bg-bloom-peach/30 border border-bloom-tan/20 p-5 rounded-2xl">
              <div>
                <span className="text-[10px] uppercase font-bold text-bloom-charcoal/60 tracking-wider">Exercise Rate</span>
                <span className="text-3xl font-extrabold block text-bloom-charcoal">{data?.exercisePercent || 0}%</span>
              </div>
              <div className="text-xs text-bloom-charcoal/80 max-w-[180px] leading-relaxed">
                Percentage of logged days where you completed a yoga, cardio, or strength routine.
              </div>
            </div>

            {exerciseData.length === 0 ? (
              <div className="flex-grow flex items-center justify-center text-sm text-bloom-charcoal/50">
                Not enough exercise data to map compliance.
              </div>
            ) : (
              <div className="w-full h-[120px] mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={exerciseData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1E3DA" />
                    <XAxis dataKey="date" stroke="#2B2523" fontSize={9} />
                    <YAxis domain={[0, 1]} ticks={[0, 1]} tickFormatter={(v) => v === 1 ? 'Yes' : 'No'} stroke="#2B2523" fontSize={9} />
                    <Tooltip formatter={(value) => [value === 1 ? 'Yes' : 'No', 'Workout Completed']} />
                    <Bar dataKey="exercise" fill="#FFD6BA" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
