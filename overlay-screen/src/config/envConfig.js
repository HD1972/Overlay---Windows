/**
 * Environment Configuration Utility
 * Parses and provides access to environment variables from .env.local
 * All REACT_APP_ prefixed variables are available in the browser
 */

// Helper function to parse boolean values
const parseBoolean = (value, defaultValue = false) => {
  if (value === undefined || value === null) return defaultValue;
  if (typeof value === 'boolean') return value;
  const str = String(value).toLowerCase().trim();
  return str === 'true' || str === '1' || str === 'yes';
};

// Helper function to parse number values
const parseNumber = (value, defaultValue = 0) => {
  if (value === undefined || value === null) return defaultValue;
  const num = Number(value);
  return isNaN(num) ? defaultValue : num;
};

// Helper function to parse string values
const parseString = (value, defaultValue = '') => {
  if (value === undefined || value === null) return defaultValue;
  return String(value).trim() || defaultValue;
};

/**
 * Overlay Configuration Object
 * Contains all configurable settings from environment variables
 */
export const overlayConfig = {
  // API Configuration
  api: {
    url: parseString(process.env.REACT_APP_API_URL, 'http://localhost:5000'),
    timeout: parseNumber(process.env.REACT_APP_API_TIMEOUT, 10000),
    autoRetry: parseBoolean(process.env.REACT_APP_AUTO_RETRY, true),
    retryAttempts: parseNumber(process.env.REACT_APP_RETRY_ATTEMPTS, 3),
    retryDelay: parseNumber(process.env.REACT_APP_RETRY_DELAY, 1000),
  },

  // UI Appearance
  appearance: {
    opacity: parseNumber(process.env.REACT_APP_OVERLAY_OPACITY, 0.6),
    bgColor: parseString(process.env.REACT_APP_OVERLAY_BG_COLOR, 'rgba(0, 0, 0, 0.6)'),
    borderColor: parseString(process.env.REACT_APP_OVERLAY_BORDER_COLOR, 'rgba(255, 255, 255, 0.2)'),
    textColor: parseString(process.env.REACT_APP_OVERLAY_TEXT_COLOR, '#ffffff'),
    accentColor: parseString(process.env.REACT_APP_OVERLAY_ACCENT_COLOR, '#4A90E2'),
    borderRadius: parseNumber(process.env.REACT_APP_OVERLAY_BORDER_RADIUS, 12),
    fontFamily: parseString(process.env.REACT_APP_OVERLAY_FONT_FAMILY, 'Libre Baskerville, serif'),
  },

  // Feature Toggles
  features: {
    showNavigation: parseBoolean(process.env.REACT_APP_SHOW_NAVIGATION, true),
    showQuestionForm: parseBoolean(process.env.REACT_APP_SHOW_QUESTION_FORM, true),
    autoScroll: parseBoolean(process.env.REACT_APP_AUTO_SCROLL, true),
    showLoading: parseBoolean(process.env.REACT_APP_SHOW_LOADING, true),
  },

  // Default Content
  content: {
    defaultHeader: parseString(process.env.REACT_APP_DEFAULT_HEADER, 'Overlay Screen'),
    defaultMessage: parseString(process.env.REACT_APP_DEFAULT_MESSAGE, 'Ready to start learning! The overlay is working.'),
    questionPlaceholder: parseString(process.env.REACT_APP_QUESTION_PLACEHOLDER, 'Type your question here...'),
    loadingMessage: parseString(process.env.REACT_APP_LOADING_MESSAGE, 'Loading step information...'),
  },

  // Behavior Settings
  behavior: {
    enableLogging: parseBoolean(process.env.REACT_APP_ENABLE_LOGGING, true),
  },

  // Message Styling
  messages: {
    aiMessageBg: parseString(process.env.REACT_APP_AI_MESSAGE_BG, 'rgba(255, 255, 255, 0.1)'),
    userMessageBg: parseString(process.env.REACT_APP_USER_MESSAGE_BG, '#4A90E2'),
    maxWidth: parseNumber(process.env.REACT_APP_MESSAGE_MAX_WIDTH, 80),
  },
};

// Log configuration in development if logging is enabled
// Use try-catch to prevent errors during module loading
try {
  if (overlayConfig && overlayConfig.behavior && overlayConfig.behavior.enableLogging && process.env.NODE_ENV === 'development') {
    console.log('[Overlay Config] Loaded configuration:', overlayConfig);
  }
} catch (error) {
  // Silently fail if logging causes issues
}

export default overlayConfig;

