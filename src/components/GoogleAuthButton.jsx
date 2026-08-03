import { GoogleLogin } from '@react-oauth/google';
import { isGoogleAuthConfigured } from '../config/auth.js';

const GoogleAuthButton = ({ onSuccess, onError, label = 'Continue with Google' }) => {
  if (!isGoogleAuthConfigured) {
    return (
      <div className="google-auth-wrap">
        <button className="google-auth-fallback" type="button" disabled>
          <span className="google-auth-mark">G</span>
          {label}
        </button>
        <p className="form-message google-auth-note">
          Add VITE_GOOGLE_CLIENT_ID in the root .env file to enable Google sign in.
        </p>
      </div>
    );
  }

  return (
    <div className="google-auth-wrap">
      <GoogleLogin onSuccess={onSuccess} onError={onError} />
    </div>
  );
};

export default GoogleAuthButton;
