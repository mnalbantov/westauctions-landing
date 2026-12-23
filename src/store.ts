import { create } from 'zustand';
import { local } from './lib/storage';

type Language = 'en' | 'bg';

const LANGUAGE_KEY = 'ah-language';

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: local.get(LANGUAGE_KEY) === 'en' ? 'en' : 'bg',
  setLanguage: (language) => {
    local.set(LANGUAGE_KEY, language);
    set({ language });
  },
}));
