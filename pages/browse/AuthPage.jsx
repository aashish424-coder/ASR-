import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { loginSchema, registerSchema } from '../../utils/authSchemas';
import { authService } from '../../services/authService';

export function AuthPage({ mode = 'login' }) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();

  const schema = isRegister ? registerSchema : loginSchema;
  const {
    register: formRegister,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: isRegister
      ? { username: '', email: '', password1: '', password2: '' }
      : { username: '', password: '', remember: true },
  });

  const redirectTo = location.state?.from?.pathname || '/';

  const onSubmit = async (data) => {
    setError('');
    try {
      if (isRegister) {
        await register(data);
      } else {
        await login(data);
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.non_field_errors?.[0] ||
        err.response?.data?.detail ||
        (isRegister ? 'Registration failed' : 'Invalid credentials');
      setError(typeof msg === 'string' ? msg : 'Authentication failed');
    }
  };

  const onForgotPassword = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    setError('');
    try {
      await authService.resetPassword(email);
      setForgotSent(true);
    } catch {
      setError('Could not send reset email. Check the address and try again.');
    }
  };

  if (showForgot) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(229,9,20,0.24),_transparent_35%),#141414] px-4 py-10 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-black/55 p-8 backdrop-blur-xl">
          <h1 className="text-2xl font-semibold">Reset password</h1>
          {forgotSent ? (
            <p className="mt-4 text-sm text-[#b3b3b3]">
              If an account exists for that email, you will receive reset instructions shortly.
            </p>
          ) : (
            <form onSubmit={onForgotPassword} className="mt-6 space-y-4">
              <input
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-2xl bg-[#e50914] px-4 py-3 font-semibold hover:bg-[#f40612]"
              >
                Send reset link
              </button>
            </form>
          )}
          <button
            type="button"
            onClick={() => setShowForgot(false)}
            className="mt-4 text-sm text-[#b3b3b3] hover:text-white"
          >
            Back to sign in
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(229,9,20,0.24),_transparent_35%),#141414] px-4 py-10 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-black/55 p-8 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <div className="mb-6 flex items-center justify-center">
          <img src="/logo.png" alt="ASR+ Logo" className="h-20 w-auto object-contain drop-shadow-lg" />
        </div>
        <h1 className="text-3xl font-semibold">
          {isRegister ? 'Create your account' : 'Welcome back'}
        </h1>

        {error && (
          <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          {isRegister && (
            <div>
              <label className="mb-2 block text-sm text-[#d2d2d2]" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                {...formRegister('username')}
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 outline-none"
              />
              {errors.username && (
                <p className="mt-1 text-xs text-red-400">{errors.username.message}</p>
              )}
            </div>
          )}
          <div>
            <label className="mb-2 block text-sm text-[#d2d2d2]" htmlFor="email">
              {isRegister ? 'Email' : 'Email or username'}
            </label>
            <input
              id="email"
              {...formRegister(isRegister ? 'email' : 'username')}
              className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
            )}
            {errors.username && !isRegister && (
              <p className="mt-1 text-xs text-red-400">{errors.username.message}</p>
            )}
          </div>
          <div>
            <label className="mb-2 block text-sm text-[#d2d2d2]" htmlFor="password">
              Password
            </label>
            <div className="flex items-center rounded-2xl border border-white/10 bg-white/10 px-4 py-3">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                {...formRegister(isRegister ? 'password1' : 'password')}
                className="w-full bg-transparent outline-none"
              />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="ml-2 text-[#b3b3b3]">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
            )}
            {errors.password1 && (
              <p className="mt-1 text-xs text-red-400">{errors.password1.message}</p>
            )}
          </div>
          {isRegister && (
            <div>
              <label className="mb-2 block text-sm text-[#d2d2d2]" htmlFor="password2">
                Confirm password
              </label>
              <input
                id="password2"
                type="password"
                {...formRegister('password2')}
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 outline-none"
              />
              {errors.password2 && (
                <p className="mt-1 text-xs text-red-400">{errors.password2.message}</p>
              )}
            </div>
          )}
          {!isRegister && (
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-[#b3b3b3]">
                <input type="checkbox" {...formRegister('remember')} className="rounded" />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => setShowForgot(true)}
                className="text-[#b3b3b3] hover:text-white"
              >
                Forgot password?
              </button>
            </div>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-[#e50914] px-4 py-3 font-semibold transition hover:bg-[#f40612] disabled:opacity-60"
          >
            {isSubmitting ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-[#b3b3b3]">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <Link
            to={isRegister ? '/login' : '/register'}
            className="font-semibold text-white hover:text-[#e50914]"
          >
            {isRegister ? 'Sign in' : 'Register'}
          </Link>
        </div>
      </div>
    </div>
  );
}
