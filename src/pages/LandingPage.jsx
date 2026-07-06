import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, Activity, Apple, CheckCircle2, AlertCircle, BookOpen } from 'lucide-react';

export default function LandingPage() {
  const { t } = useTranslation();

  const myths = [
    {
      myth: 'You cannot exercise while menstruating.',
      fact: 'Gentle aerobic workouts, pilates, and yoga can actually increase blood flow and release endorphins, significantly reducing period cramps and fatigue.',
    },
    {
      myth: 'Irregular cycles are always a sign of a disease.',
      fact: 'Fluctuations in stress levels, travel, changes in body weight, and sleep patterns commonly cause temporary irregularities. However, persistent changes should be evaluated.',
    },
    {
      myth: 'A normal menstrual cycle is exactly 28 days.',
      fact: 'A healthy adult cycle ranges anywhere from 21 to 35 days. Each body has its own unique rhythm, which is why tracking personal baselines is key.',
    }
  ];

  const hygiene = [
    {
      title: 'Diverse Product Choices',
      desc: 'Understand your options—from organic cotton tampons and pads to reusable options like silicone menstrual cups, discs, and period underwear. Pick what feels best for your body structure.'
    },
    {
      title: 'Safe Changing Intervals',
      desc: 'Change tampons and pads every 4 to 6 hours, and empty menstrual cups every 8 to 12 hours. This helps prevent bacteria build-up and maintains fresh vaginal health.'
    },
    {
      title: 'TSS Awareness',
      desc: 'Toxic Shock Syndrome (TSS) is rare but critical. Practice safe usage by using the lowest absorbency necessary and washing your hands before inserting any period products.'
    }
  ];

  const nutrition = [
    {
      phase: 'Menstrual Phase (Rest & Restore)',
      tips: 'Focus on warm iron-rich foods (spinach, lentils, dark chocolate) and Vitamin C (citrus, peppers) to aid iron absorption. Stay warm with herbal infusions like ginger tea.'
    },
    {
      phase: 'Follicular Phase (Energize & Plan)',
      tips: 'Incorporate light, fresh, fermented foods (kimchi, kefir, cruciferous veggies) to help metabolize estrogen. Support energy levels with complex carbohydrates.'
    },
    {
      phase: 'Ovulation Phase (Vibrant & Social)',
      tips: 'Estrogen peaks—eat liver-supporting foods (broccoli, onions, garlic) and antioxidants. Prioritize hydration and fresh berries.'
    },
    {
      phase: 'Luteal Phase (Wind Down & Nourish)',
      tips: 'Progesterone rises, increasing metabolic demands. Eat magnesium-rich foods (seeds, avocado, leafy greens) to curb sweet cravings and support mood stability.'
    }
  ];

  return (
    <div className="flex flex-col bg-bloom-bg text-bloom-charcoal">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 md:py-24 px-6 md:px-12 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 flex flex-col items-start text-left gap-6 z-10">
          <span className="bloom-badge">{t('tagline')}</span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-bloom-charcoal leading-tight">
            {t('landing_title')}
          </h1>
          <p className="text-lg text-bloom-charcoal/80 max-w-xl leading-relaxed">
            {t('landing_subtitle')}
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-2">
            <Link to="/signup" className="bloom-btn-primary px-8 py-3.5 shadow-md">
              {t('btn_get_started')}
            </Link>
            <Link to="/login" className="bloom-btn-secondary px-8 py-3.5">
              {t('btn_login')}
            </Link>
          </div>
        </div>

        {/* Decorative Graphic Element */}
        <div className="flex-1 w-full max-w-md md:max-w-none flex justify-center items-center relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-bloom-pink/40 to-bloom-tan/40 rounded-full blur-3xl filter opacity-70 animate-pulse-ring"></div>
          <div className="w-[300px] h-[300px] md:w-[400px] md:h-[400px] bg-bloom-peach border-2 border-bloom-tan rounded-full flex flex-col items-center justify-center p-8 text-center shadow-lg relative border-dashed">
            <span className="text-7xl md:text-9xl mb-4 select-none">🌸</span>
            <h3 className="font-bold text-xl md:text-2xl text-bloom-charcoal">Bloom Wellness</h3>
            <p className="text-xs text-bloom-charcoal/60 mt-1 max-w-xs">Track cycle symptoms, sync meals & workouts, chat with AI</p>
          </div>
        </div>
      </section>

      {/* Myths vs Facts Section */}
      <section className="bg-white py-16 px-6 md:px-12 border-t border-b border-bloom-tan/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col items-center">
            <Heart className="h-8 w-8 text-bloom-pink mb-3" />
            <h2 className="text-3xl font-bold tracking-tight">{t('myths_facts')}</h2>
            <p className="text-bloom-charcoal/70 mt-2">Let's separate standard misconceptions from physiological facts about menstrual wellness.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {myths.map((m, idx) => (
              <div key={idx} className="bloom-card flex flex-col gap-4 bg-bloom-bg/40 border-none">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs uppercase text-red-500 tracking-wider">Myth</h4>
                    <p className="text-sm font-semibold text-bloom-charcoal/90 mt-0.5">{m.myth}</p>
                  </div>
                </div>
                <div className="h-px bg-bloom-tan/20"></div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs uppercase text-green-600 tracking-wider">Fact</h4>
                    <p className="text-sm text-bloom-charcoal/80 mt-0.5 leading-relaxed">{m.fact}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hygiene Basics Section */}
      <section className="py-16 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col items-center">
          <BookOpen className="h-8 w-8 text-bloom-tan mb-3" />
          <h2 className="text-3xl font-bold tracking-tight">{t('hygiene_basics')}</h2>
          <p className="text-bloom-charcoal/70 mt-2">Essential practices for healthy, comfortable cycle management.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {hygiene.map((item, idx) => (
            <div key={idx} className="bg-bloom-peach/50 border border-bloom-tan/30 rounded-3xl p-6 hover:shadow-sm transition-all duration-300">
              <span className="text-2xl font-extrabold text-bloom-tan block mb-3">0{idx + 1}</span>
              <h3 className="font-bold text-lg mb-2">{item.title}</h3>
              <p className="text-sm text-bloom-charcoal/80 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Nutrition Basics Section */}
      <section className="bg-bloom-peach/30 py-16 px-6 md:px-12 border-t border-bloom-tan/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col items-center">
            <Apple className="h-8 w-8 text-bloom-tan mb-3" />
            <h2 className="text-3xl font-bold tracking-tight">{t('nutrition_basics')}</h2>
            <p className="text-bloom-charcoal/70 mt-2">Aligning your diet with your hormones can reduce cramping, boost mood, and balance energy levels.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {nutrition.map((n, idx) => (
              <div key={idx} className="bg-white border border-bloom-tan/30 p-6 rounded-3xl flex flex-col justify-between shadow-sm">
                <div>
                  <h3 className="font-bold text-md text-bloom-charcoal mb-2 pb-2 border-b border-bloom-tan/20">{n.phase}</h3>
                  <p className="text-xs text-bloom-charcoal/80 leading-relaxed">{n.tips}</p>
                </div>
                <div className="mt-4 flex items-center justify-between text-[10px] text-bloom-charcoal/50 font-bold uppercase tracking-widest">
                  <span>Cycle Sync</span>
                  <span>🌿</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer Call-To-Action */}
      <section className="bg-bloom-tan/40 py-16 px-6 md:px-12 text-center border-t border-bloom-tan/20">
        <div className="max-w-xl mx-auto flex flex-col gap-6 items-center">
          <span className="text-4xl">🌸</span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Sync With Your Body's Cycle</h2>
          <p className="text-sm text-bloom-charcoal/80 leading-relaxed">
            Join thousands of women who use Bloom to track periods, configure expert diet guidelines, adjust workloads based on hormonal fatigue, and build healthy wellness patterns.
          </p>
          <Link to="/signup" className="bloom-btn-primary px-10 py-4 shadow-md mt-2">
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Copyright Footer */}
      <footer className="bg-bloom-charcoal text-bloom-bg/60 py-6 px-6 text-center text-xs">
        <p>&copy; {new Date().getFullYear()} Bloom Menstrual Wellness Platform. Dedicated to health empowerment.</p>
      </footer>

    </div>
  );
}
