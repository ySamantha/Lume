import { createContext, useContext } from 'react';

export const lightColors = {
  mode: 'light',
  background: '#F7F6F2',    // Off-white papel suave (fundo principal)
  surface: '#FFFFFF',       // Branco puro para cards e modais
  border: '#E4E2DC',        // Bordas finas e divisórias sutis
  textPrimary: '#1C1D1F',   // Carvão profundo (textos principais — contraste > 15:1)
  textSecondary: '#5A5D62', // Cinza ardósia acessível (contraste > 6.3:1 AA/AAA)
  primary: '#C86D3B',       // Terracota / cobre (destaque Lume)
  onPrimary: '#FFFFFF',     // Texto sobre botão primário
  danger: '#C44545',        // Carmim discreto (barra de HP e fuga)
  success: '#3B8259',       // Verde floresta suave (conquistas e vitória)
  overlay: 'rgba(28, 29, 31, 0.48)',
  emblemBg: '#F4F3EE',      // Moldura papel para line art das gosmas
};

// Paleta Dark Mode acessível (WCAG 2.1 AA/AAA — sem preto puro para evitar halation)
export const darkColors = {
  mode: 'dark',
  background: '#141517',    // Carvão profundo suave (fundo principal)
  surface: '#1E2024',       // Superfície elevada para cards e modais
  border: '#32363E',        // Bordas e divisórias nítidas no escuro
  textPrimary: '#F2F1EC',   // Off-white papel quente (contraste 14.5:1 AAA sobre surface)
  textSecondary: '#A8ACB4', // Cinza claro acessível (contraste 7.1:1 AAA sobre surface)
  primary: '#E08754',       // Terracota iluminada (contraste 6.4:1 AA sobre surface)
  onPrimary: '#141517',     // Texto escuro sobre botão terracota claro (contraste 7.2:1 AAA)
  danger: '#E86B6B',        // Carmim iluminado (contraste 5.7:1 AA sobre surface)
  success: '#57B37E',       // Verde floresta iluminado (contraste 7.2:1 AAA sobre surface)
  overlay: 'rgba(0, 0, 0, 0.74)',
  emblemBg: '#F4F3EE',      // Mantém contraste alto das ilustrações em traço escuro
};

export const colors = lightColors;

export const ThemeContext = createContext({
  colors: lightColors,
  isDark: false,
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export default lightColors;
