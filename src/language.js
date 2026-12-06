import { createContext, useContext } from 'react';
import { localizer } from './locales';

export const Language = createContext(localizer('fa'));
export const useLanguage = () => useContext(Language);
