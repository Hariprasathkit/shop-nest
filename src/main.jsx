import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { googleClientId, isGoogleAuthConfigured } from './config/auth.js';
import App from './App.jsx';
import './index.css';

const app = <App />;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            {isGoogleAuthConfigured ? (
              <GoogleOAuthProvider clientId={googleClientId}>
                {app}
              </GoogleOAuthProvider>
            ) : (
              app
            )}
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
