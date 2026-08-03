const placeholderClientId = 'your-google-oauth-client-id.apps.googleusercontent.com';

export const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || '';
export const isGoogleAuthConfigured = Boolean(googleClientId && googleClientId !== placeholderClientId);
