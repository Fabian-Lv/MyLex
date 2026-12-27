import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useLogin } from '../../hooks/auth/useLogin';

export default function Login() {
  const {
    user,
    authLoading,
    loading,
    error,
    successMsg,
    formData,
    handleChange,
    handleEmailSubmit,
    handleGoogleLogin
  } = useLogin();

  if (user) {
    return <Navigate to="/app/dashboard" replace />;
  }

  if (authLoading) return null;

  return (
    <div className="min-h-screen bg-[#071320] flex items-center justify-center p-4 relative overflow-hidden font-sans z-[1]">

      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/10 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 rounded-full blur-[150px] pointer-events-none z-0"></div>

      {/* Contenedor Glassmorphism */}
      <div className="w-full max-w-md bg-[#0e0c1d]/80 backdrop-blur-[15px] p-8 md:p-10 rounded-[25px] border border-[#00c3ff]/30 shadow-[0_10px_40px_rgba(0,0,0,0.8)] relative z-10 transition-all duration-500">

        <div className="text-center mb-8">
          <h1 className="text-[2.5rem] font-extrabold text-white drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] tracking-wide">
            My<span className='text-[#00c3ff]'>Lex</span>
          </h1>
          <p className="text-[#a0a0a0] mt-2 text-sm uppercase tracking-widest font-bold">
            Sign in to your account
          </p>
        </div>

        {error && (
          <div className="bg-blue-600/10 border border-blue-500/50 text-white font-bold px-4 py-3 rounded-[15px] mb-6 text-sm text-center shadow-[inset_0_0_10px_rgba(59,130,246,0.2)]">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] px-4 py-3 rounded-[15px] mb-6 text-sm text-center shadow-[inset_0_0_10px_rgba(0,195,255,0.1)] font-medium drop-shadow-[0_0_5px_rgba(0,195,255,0.5)]">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleEmailSubmit} className="flex flex-col gap-4 mb-5">
          <div>
            <label htmlFor="email" className="block text-xs uppercase tracking-wider text-[#a0a0a0] font-bold mb-1.5">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full bg-[#071320]/80 border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white placeholder-[#a0a0a0]/50 focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs uppercase tracking-wider text-[#a0a0a0] font-bold mb-1.5">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full bg-[#071320]/80 border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white placeholder-[#a0a0a0]/50 focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all"
            />
          </div>

          <p className="text-xs text-[#a0a0a0] text-center">
            Email &amp; password sign-in is currently unavailable for general accounts. Please use Google.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#00c3ff]/20 border border-[#00c3ff]/50 text-[#00c3ff] py-3 rounded-full font-extrabold uppercase tracking-wider hover:bg-[#00c3ff]/30 transition-colors duration-300 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="flex items-center gap-3 mb-5">
          <div className="h-px flex-1 bg-[#00c3ff]/20"></div>
          <span className="text-xs uppercase tracking-widest text-[#a0a0a0] font-bold">or continue with</span>
          <div className="h-px flex-1 bg-[#00c3ff]/20"></div>
        </div>

        <button
          type="button"
          onClick={() => handleGoogleLogin()}
          disabled={loading}
          className="w-full bg-white text-[#071320] py-3.5 rounded-full font-extrabold flex items-center justify-center gap-3 hover:bg-gray-200 transition-colors duration-300 disabled:opacity-50 shadow-[0_5px_15px_rgba(255,255,255,0.1)] hover:shadow-[0_5px_20px_rgba(255,255,255,0.2)]"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Google
        </button>

        <p className="text-[11px] text-center text-[#a0a0a0] mt-4 leading-relaxed">
          By signing in with Google, you agree to our{' '}
          <Link to="/terms" className="text-[#00c3ff] hover:underline font-bold">
            Terms of Service
          </Link>
          ,{' '}
          <Link to="/privacy" className="text-[#00c3ff] hover:underline font-bold">
            Privacy Policy
          </Link>{' '}
          and{' '}
          <Link to="/cookies" className="text-[#00c3ff] hover:underline font-bold">
            Cookies Policy
          </Link>.
        </p>

        {/* Registration toggle hidden while using Google-only authentication. */}
      </div>
    </div>
  );
}