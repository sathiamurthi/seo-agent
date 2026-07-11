import React, { useState } from 'react';
import { dbMock, type User } from '../services/dbMock';
import { Mail, Lock, User as UserIcon, ShieldCheck, RefreshCw, Eye, EyeOff, Users, Briefcase, CheckCircle2 } from 'lucide-react';

interface AuthFlowProps {
  onAuthSuccess: (user: User) => void;
}

type AuthMode = 'login' | 'register' | 'forgot';

export const AuthFlow: React.FC<AuthFlowProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  
  // Form fields
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UI states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const resetFormState = () => {
    setError(null);
    setSuccess(null);
  };

  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode);
    resetFormState();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide all details.');
      return;
    }
    
    setError(null);
    setLoading(true);
    try {
      const user = await dbMock.login(email, password);
      onAuthSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !fullName || !password || !confirmPassword) {
      setError('Please provide all fields.');
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const user = await dbMock.register(email, fullName, password);
      onAuthSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const msg = await dbMock.forgotPassword(email);
      setSuccess(msg);
    } catch (err: any) {
      setError(err.message || 'Error executing request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#f7faf8] font-body">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* Left Column: Sign-In / Register Form Card */}
        <div className="lg:col-span-6 w-full">
          <div className="brand-card rounded-3xl p-6 sm:p-10 relative overflow-hidden">
            
            {/* Find Jobs / Find Talent Selector Tabs */}
            <div className="grid grid-cols-2 border border-slate-200 rounded-xl p-1 mb-8 bg-slate-50/50">
              <button
                type="button"
                onClick={() => handleModeChange('login')}
                className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer ${
                  mode === 'login' 
                    ? 'bg-white text-[#00733b] shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Users className="h-4 w-4" /> Find Jobs
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('register')}
                className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer ${
                  mode === 'register' 
                    ? 'bg-white text-[#00733b] shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Briefcase className="h-4 w-4" /> Find Talent
              </button>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs sm:text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 bg-teal-50 border border-teal-100 rounded-xl text-teal-700 text-xs sm:text-sm">
                {success}
              </div>
            )}

            {/* LOGIN MODE */}
            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-1.5">
                  <h2 className="text-3xl font-header font-bold text-[#0c1a30]">Welcome Back</h2>
                  <p className="text-sm text-slate-500">Sign in to access your profile and job applications.</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Mail className="h-4.5 w-4.5" />
                    </span>
                    <input
                      type="email"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:border-[#00733b] focus:ring-1 focus:ring-[#00733b] transition"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Password</label>
                  </div>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Lock className="h-4.5 w-4.5" />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:border-[#00733b] focus:ring-1 focus:ring-[#00733b] transition"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleModeChange('forgot')}
                    className="text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-800 transition"
                  >
                    Forgot Your Password
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl brand-button font-bold text-base transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    'Sign In'
                  )}
                </button>

                <div className="text-center pt-2 text-xs sm:text-sm text-slate-500">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => handleModeChange('register')}
                    className="text-[#00733b] hover:text-[#005d2f] font-bold transition"
                  >
                    Sign Up
                  </button>
                </div>
              </form>
            )}

            {/* REGISTER MODE */}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-1.5">
                  <h2 className="text-3xl font-header font-bold text-[#0c1a30]">Create Account</h2>
                  <p className="text-sm text-slate-500">Register as a developer or employer to audit website details.</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <UserIcon className="h-4.5 w-4.5" />
                    </span>
                    <input
                      type="text"
                      placeholder="Alex Carter"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:border-[#00733b] focus:ring-1 focus:ring-[#00733b] transition"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Mail className="h-4.5 w-4.5" />
                    </span>
                    <input
                      type="email"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:border-[#00733b] focus:ring-1 focus:ring-[#00733b] transition"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Password</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Lock className="h-4.5 w-4.5" />
                    </span>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:border-[#00733b] focus:ring-1 focus:ring-[#00733b] transition"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Confirm Password</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <ShieldCheck className="h-4.5 w-4.5" />
                    </span>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:border-[#00733b] focus:ring-1 focus:ring-[#00733b] transition"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 mt-2 rounded-xl brand-button font-bold text-base transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    'Register Account'
                  )}
                </button>

                <div className="text-center pt-2 text-xs sm:text-sm text-slate-500">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => handleModeChange('login')}
                    className="text-[#00733b] hover:text-[#005d2f] font-bold transition"
                  >
                    Log In
                  </button>
                </div>
              </form>
            )}

            {/* FORGOT MODE */}
            {mode === 'forgot' && (
              <form onSubmit={handleForgotPassword} className="space-y-6">
                <div className="space-y-1.5">
                  <h2 className="text-3xl font-header font-bold text-[#0c1a30]">Forgot Password</h2>
                  <p className="text-sm text-slate-500">Enter your email and we'll dispatch a password reset link.</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Mail className="h-4.5 w-4.5" />
                    </span>
                    <input
                      type="email"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:border-[#00733b] focus:ring-1 focus:ring-[#00733b] transition"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl brand-button font-bold text-base transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    'Request Reset Link'
                  )}
                </button>

                <div className="text-center pt-2 text-xs sm:text-sm text-slate-500">
                  Back to{' '}
                  <button
                    type="button"
                    onClick={() => handleModeChange('login')}
                    className="text-[#00733b] hover:text-[#005d2f] font-bold transition"
                  >
                    Log In
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Premium Pitch & Features */}
        <div className="lg:col-span-6 w-full space-y-6 sm:space-y-8 lg:pl-4 text-left">
          
          {/* Badge */}
          <div className="inline-block">
            <span className="brand-badge text-xs px-4 py-1.5 rounded-full border tracking-widest uppercase">
              World's #1 Aviation Job Board
            </span>
          </div>

          {/* Heading */}
          <div className="space-y-4">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-header font-bold text-[#0c1a30] leading-none">
              Aviation Careers <br />
              <span className="text-[#00733b]">Start Here.</span>
            </h1>
            
            {/* Italicized Description */}
            <p className="text-base sm:text-lg text-slate-600 italic font-body leading-relaxed max-w-lg">
              From A&amp;P mechanics to airline pilots — JSfirm connects aviation professionals with the companies that need them most.
            </p>
          </div>

          {/* Icons Grid */}
          <div className="space-y-5 max-w-md pt-2">
            
            {/* Item 1 */}
            <div className="flex items-start gap-4">
              <span className="h-10 w-10 shrink-0 rounded-full bg-[#00733b] text-white flex items-center justify-center shadow-md shadow-[#00733b]/10">
                <CheckCircle2 className="h-5.5 w-5.5" />
              </span>
              <div className="space-y-0.5">
                <p className="text-base sm:text-lg font-bold text-slate-800">50,000+ Aviation Professionals</p>
                <p className="text-xs sm:text-sm text-slate-500">Active resumes across every aviation discipline.</p>
              </div>
            </div>

            {/* Item 2 */}
            <div className="flex items-start gap-4">
              <span className="h-10 w-10 shrink-0 rounded-full bg-[#00733b] text-white flex items-center justify-center shadow-md shadow-[#00733b]/10">
                <CheckCircle2 className="h-5.5 w-5.5" />
              </span>
              <div className="space-y-0.5">
                <p className="text-base sm:text-lg font-bold text-slate-800">1,200+ Active Job Listings</p>
                <p className="text-xs sm:text-sm text-slate-500">New roles added daily from verified employers.</p>
              </div>
            </div>

            {/* Item 3 */}
            <div className="flex items-start gap-4">
              <span className="h-10 w-10 shrink-0 rounded-full bg-[#00733b] text-white flex items-center justify-center shadow-md shadow-[#00733b]/10">
                <CheckCircle2 className="h-5.5 w-5.5" />
              </span>
              <div className="space-y-0.5">
                <p className="text-base sm:text-lg font-bold text-slate-800">Verified Aviation Employers</p>
                <p className="text-xs sm:text-sm text-slate-500">Every company is reviewed before posting.</p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
