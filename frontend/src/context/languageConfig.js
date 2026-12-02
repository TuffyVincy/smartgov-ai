import { createContext, useContext } from 'react';

export const LanguageContext = createContext(null);

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
];

export const TRANSLATIONS = {
  en: {
    heroBadge: 'Official AI-Powered E-Governance Portal',
    heroTitle: 'Unified Government Services, Simplified for Every Citizen',
    heroSubtitle:
      'Discover public services, verify welfare scheme eligibility with AI, submit digital applications, and track progress transparently in real time.',
    searchPlaceholder:
      'Try "income certificate", "student scholarship", or "birth registration"',
    searchBtn: 'Search',
    ctaPrimary: 'Explore Services',
    ctaSecondary: 'Check Scheme Eligibility',
  },
  hi: {
    heroBadge: 'एआई-संचालित एकीकृत ई-गवर्नेंस पोर्टल',
    heroTitle: 'हर नागरिक के लिए सरल और एकीकृत सरकारी सेवाएँ',
    heroSubtitle:
      'सरकारी सेवाएँ खोजें, एआई की मदद से योजनाओं की पात्रता जांचें, ऑनलाइन आवेदन करें और रीयल-टाइम स्थिति ट्रैक करें।',
    searchPlaceholder:
      '"आय प्रमाण पत्र", "छात्रवृत्ति", या "जन्म पंजीकरण" खोजें',
    searchBtn: 'खोजें',
    ctaPrimary: 'सेवाएँ देखें',
    ctaSecondary: 'योजना पात्रता जांचें',
  },
  ta: {
    heroBadge: 'AI அடிப்படையிலான ஒருங்கிணைந்த மின்-ஆளுமை தளம்',
    heroTitle: 'ஒவ்வொரு குடிமகனுக்கும் எளிமையாக்கப்பட்ட அரசு சேவைகள்',
    heroSubtitle:
      'பொது சேவைகளை கண்டறியவும், AI மூலம் திட்ட தகுதியை சரிபார்க்கவும், ஆன்லைனில் விண்ணப்பிக்கவும் மற்றும் நிலையை நேரடியாக அறியவும்.',
    searchPlaceholder:
      '"வருமான சான்றிதழ்", "கல்வி உதவித்தொகை" என தேடுங்கள்',
    searchBtn: 'தேடுக',
    ctaPrimary: 'சேவைகளை பார்க்க',
    ctaSecondary: 'திட்ட தகுதியை சரிபார்',
  },
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'en',
      setLanguage: () => {},
      copy: TRANSLATIONS.en,
    };
  }
  return ctx;
}
