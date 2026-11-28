/** Windows draws its own window buttons (top right), so the app hides the macOS lights. */
export const isWindows = typeof navigator !== 'undefined' && /Windows/.test(navigator.userAgent);
/** Inside the Electron shell on Windows the native buttons overlay the toolbar's right edge. */
export const isWindowsShell = isWindows && /Electron/.test(navigator.userAgent);
