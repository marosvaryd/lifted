// Global configuration for manual experimentation during development
// Adjust values here and reload the page to see changes
window.AppConfig = {
  balloon: {
    // Width can be any valid CSS length or function (e.g., '36vw', '180px')
    width: '18vw',
    // Aspect ratio in CSS syntax. Examples: '3 / 4', '1 / 1', '9 / 16'
    aspectRatio: '3 / 4',
    // Scale multiplier for the balloon size (1.0 = normal, 0.5 = half, 2.0 = double, etc.)
    scale: 1.5,
  },
  obstacles: {
    // Offsets (in pixels) to position labels above obstacles
    labelTimeOffsetPx: 10,     // distance above top for time label
    labelHeightOffsetPx: 32    // distance above top for height label
  },
  deadlines: {
    // seconds to complete chosen (non-base) tasks before they fail
    easy: 60,      // 1 minute
    medium: 120,   // 2 minutes
    difficult: 180,// 3 minutes
    fallback: 45,
  },
  // Note: Sky gradient colors are defined in styles.css CSS variables, not here
  
  backgrounds: {
    // Scale multiplier for background graphics (BG1, BG2, BG3)
    // 1.0 = original size (470px width), 0.5 = half size, 2.0 = double size, etc.
    scale: 2.5,
    // Note: Gradient colors are defined in styles.css CSS variables, not here
  },
};


