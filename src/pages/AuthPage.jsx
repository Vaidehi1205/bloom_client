import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../App';
import { Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { apiUrl } from '../api';

export default function AuthPage({ isSignup }) {
  const { login } = useContext(AuthContext);
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Client-side Validation
    if (!email || !password) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    if (isSignup && password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      const endpoint = isSignup ? 'signup' : 'login';
      const res = await fetch(apiUrl(`/api/auth/${endpoint}`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password, locale: 'en' })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }

      login(data.token, data.user);
      navigate(isSignup ? '/onboarding' : '/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-white border border-bloom-tan/40 p-8 rounded-3xl shadow-sm">
        
        {/* Header Title */}
        <div className="text-center mb-8">
          <span className="text-4xl">🌸</span>
          <h2 className="text-3xl font-extrabold text-bloom-charcoal mt-3">
            {isSignup ? 'Create Your Account' : 'Welcome Back'}
          </h2>
          <p className="text-xs text-bloom-charcoal/60 mt-1.5">
            {isSignup 
              ? 'Start syncing your health, meals, and activities.' 
              : 'Log in to access your dashboard, plans, and tracker.'
            }
          </p>
        </div>

        {/* Error Callout */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-6 flex items-start gap-2.5 text-sm">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-bloom-charcoal/50">
                <Mail className="h-4.5 w-4.5" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl pl-10 pr-4 py-3 text-sm text-bloom-charcoal placeholder-bloom-charcoal/40 focus:outline-none focus:ring-2 focus:ring-bloom-pink/50 focus:border-bloom-tan transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1.5">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-bloom-charcoal/50">
                <Lock className="h-4.5 w-4.5" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl pl-10 pr-4 py-3 text-sm text-bloom-charcoal placeholder-bloom-charcoal/40 focus:outline-none focus:ring-2 focus:ring-bloom-pink/50 focus:border-bloom-tan transition-all"
              />
            </div>
          </div>

          {isSignup && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-bloom-charcoal/50">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full bg-bloom-bg/30 border border-bloom-tan/40 rounded-2xl pl-10 pr-4 py-3 text-sm text-bloom-charcoal placeholder-bloom-charcoal/40 focus:outline-none focus:ring-2 focus:ring-bloom-pink/50 focus:border-bloom-tan transition-all"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bloom-btn-primary py-3.5 mt-2 flex items-center justify-center gap-2 shadow-sm font-bold active:scale-98"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              isSignup ? 'Create Account' : 'Log In'
            )}
          </button>

        </form>

        {/* Switch Link */}
        <div className="text-center mt-6 pt-6 border-t border-bloom-tan/20">
          <p className="text-xs text-bloom-charcoal/70">
            {isSignup ? 'Already have an account?' : "Don't have an account yet?"}{' '}
            <Link
              to={isSignup ? '/login' : '/signup'}
              className="font-bold text-bloom-charcoal hover:underline decoration-bloom-tan decoration-2"
            >
              {isSignup ? 'Log In' : 'Sign Up'}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
