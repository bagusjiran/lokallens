// src/themeUtils.js
export function applyTheme(theme) {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        root.classList.add(systemTheme);
    } else {
        root.classList.add(theme);
    }
    localStorage.setItem('theme', theme);
}

export function getStoredTheme() {
    return localStorage.getItem('theme') || 'system';
}