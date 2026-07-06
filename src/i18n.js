import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appName: 'Bloom',
      tagline: 'Hormonal Health & Wellness',
      landing_title: 'Empower Your Cycle, Embrace Your Wellness',
      landing_subtitle: 'Bloom combines smart menstrual cycle tracking, customized nutrition and workout planning, and personalized AI support to harmonize with your body\'s natural rhythms.',
      btn_get_started: 'Get Started',
      btn_login: 'Log In',
      btn_signup: 'Sign Up',
      btn_logout: 'Log Out',
      nav_home: 'Dashboard',
      nav_tracker: 'Cycle Tracker',
      nav_plan: 'Weekly Plan',
      nav_insights: 'Insights',
      nav_community: 'Community Feed',
      onboarding_title: 'Personalize Your Journey',
      onboarding_step: 'Step {{current}} of {{total}}',
      dashboard_welcome: 'Welcome back, Bloom Member',
      dashboard_phase: 'Current Phase',
      dashboard_today_plan: 'Today\'s Wellness Plan',
      dashboard_quick_log: 'Quick Daily Log',
      tracker_title: 'Cycle Tracker Calendar',
      tracker_predicted: 'Predicted next period start date:',
      plan_title: 'Your Adaptive Weekly Plan',
      plan_tip: 'Feeling fatigued or sore? Ask the chatbot assistant below to adjust your plan!',
      insights_title: 'Your Health Analytics',
      community_title: 'Community Spaces',
      community_anonymous: 'Post Anonymously',
      locale_english: 'English',
      locale_spanish: 'Spanish',
      myths_facts: 'Myths vs. Facts',
      hygiene_basics: 'Hygiene & Health',
      nutrition_basics: 'Nutrition Guide'
    }
  },
  es: {
    translation: {
      appName: 'Bloom',
      tagline: 'Salud Hormonal y Bienestar',
      landing_title: 'Potencia tu ciclo, abraza tu bienestar',
      landing_subtitle: 'Bloom combina el seguimiento inteligente del ciclo menstrual, la planificación personalizada de nutrición y ejercicios, y el soporte de IA para armonizar con los ritmos naturales de tu cuerpo.',
      btn_get_started: 'Comenzar',
      btn_login: 'Iniciar Sesión',
      btn_signup: 'Registrarse',
      btn_logout: 'Cerrar Sesión',
      nav_home: 'Panel',
      nav_tracker: 'Calendario',
      nav_plan: 'Plan Semanal',
      nav_insights: 'Estadísticas',
      nav_community: 'Comunidad',
      onboarding_title: 'Personaliza tu viaje',
      onboarding_step: 'Paso {{current}} de {{total}}',
      dashboard_welcome: 'Bienvenida de nuevo, Miembro de Bloom',
      dashboard_phase: 'Fase Actual',
      dashboard_today_plan: 'Plan de Bienestar de Hoy',
      dashboard_quick_log: 'Registro Diario Rápido',
      tracker_title: 'Calendario de Seguimiento',
      tracker_predicted: 'Próximo período previsto:',
      plan_title: 'Tu Plan Semanal Adaptativo',
      plan_tip: '¿Te sientes cansada o adolorida? ¡Pídele al chatbot asistente que ajuste tu plan!',
      insights_title: 'Análisis de tu Salud',
      community_title: 'Espacios de la Comunidad',
      community_anonymous: 'Publicar de forma anónima',
      locale_english: 'Inglés',
      locale_spanish: 'Español',
      myths_facts: 'Mitos vs. Realidades',
      hygiene_basics: 'Higiene y Salud',
      nutrition_basics: 'Guía de Nutrición'
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
