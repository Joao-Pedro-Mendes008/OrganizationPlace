import { create } from 'twrnc';

export const tw = create({
  theme: {
    extend: {
      colors: {
        ghDarkBg: '#0d1117',
        ghDarkSurface: '#161b22',
        ghDarkElevated: '#21262d',
        ghDarkBorder: '#30363d',
        ghDarkText: '#e6edf3',
        ghDarkMuted: '#8b949e',
        ghLightBg: '#ffffff',
        ghLightSurface: '#f6f8fa',
        ghLightElevated: '#eaeef2',
        ghLightBorder: '#d0d7de',
        ghLightText: '#1f2328',
        ghLightMuted: '#59636e',
        ghAccent: '#2f81f7',
        ghSuccess: '#238636',
        ghSuccessBright: '#3fb950',
        ghWarning: '#d29922',
        ghDanger: '#f85149',
      },
    },
  },
});
