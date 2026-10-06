import React, { useState, useRef, useEffect } from 'react';
import type { I18nContent } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';

interface LoginModalProps {
    onClose: () => void;
    t: I18nContent;
}

export const LoginModal = ({ onClose, t }: LoginModalProps) => {
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const { login, signup, loginWithGoogle, loginWithProvider } = useAuth();
    const { addToast } = useToast();
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            if (mode === 'login') {
                await login(email, password, rememberMe);
                addToast(t.welcome + '!', 'success');
            } else {
                if (!name.trim()) {
                    setError('Name is required');
                    setIsSubmitting(false);
                    return;
                }
                if (password.length < 8) {
                    setError('Password must be at least 8 characters');
                    setIsSubmitting(false);
                    return;
                }
                await signup(name, email, password);
                addToast('Account created! ' + t.welcome + '!', 'success');
            }
            onClose();
        } catch (err: any) {
            const message = err?.message || (mode === 'login' ? 'Invalid email or password' : 'Signup failed');
            setError(message);
            addToast(message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsSubmitting(true);
        try {
            const googleCredential = (window as any).googleLastCredential;
            if (googleCredential) {
                await loginWithGoogle(googleCredential);
                addToast(t.welcome + '!', 'success');
                onClose();
            } else {
                addToast('Google Sign-In requires active OAuth credentials. Please register or sign in with your email.', 'info');
            }
        } catch (err: any) {
            addToast(err?.message || 'Google login failed', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSocialLogin = async (provider: 'facebook') => {
        setIsSubmitting(true);
        try {
            await loginWithProvider(provider);
            addToast(t.welcome + '!', 'success');
            onClose();
        } catch (err: any) {
            addToast(err?.message || `${provider} login failed`, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="login-modal-title"
                className="bg-[#FFFDF9] border border-[#E8DFC9] rounded-3xl shadow-2xl w-full max-w-md relative overflow-hidden transform transition-all duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Decorative Header Matching Temple Theme */}
                <div className="relative bg-gradient-to-br from-[#3B0F0F] via-[#4A1414] to-[#2D0B0E] p-8 text-center overflow-hidden border-b border-[#D4AF37]/30">
                    {/* Sacred pattern overlay */}
                    <div className="absolute inset-0 opacity-15">
                        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #D4AF37 1px, transparent 1px), radial-gradient(circle at 80% 50%, #D4AF37 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
                    </div>
                    <div className="relative z-10">
                        <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-[#FAF5ED]/10 backdrop-blur-md flex items-center justify-center border border-[#D4AF37]/40 shadow-lg">
                            <span className="text-2xl text-[#E8C56A]">🪷</span>
                        </div>
                        <h2 id="login-modal-title" className="text-2xl sm:text-3xl font-serif font-bold text-[#FFFDF9] tracking-tight">
                            {mode === 'login' ? t.login : t.signup}
                        </h2>
                        {/* Golden Lotus Accent */}
                        <div className="flex items-center justify-center gap-2 mt-1">
                            <div className="w-6 h-px bg-[#D4AF37]/50"></div>
                            <span className="text-[10px] text-[#D4AF37]">ॐ</span>
                            <div className="w-6 h-px bg-[#D4AF37]/50"></div>
                        </div>
                        <p className="text-[#FAF5ED]/80 text-xs font-serif mt-2">
                            {mode === 'login' ? 'Welcome back, devotee • Enter the sacred portal' : 'Begin your divine spiritual journey on Dharma Setu'}
                        </p>
                    </div>

                    {/* Close button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-[#FAF5ED]/70 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/10"
                        aria-label="Close login modal"
                    >
                        <Icon name="x" className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-8 space-y-5">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                            <Icon name="alert-triangle" className="w-4 h-4 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    {/* Name (signup only) */}
                    {mode === 'signup' && (
                        <div>
                            <label htmlFor="login-name" className="block text-sm font-semibold text-stone-700 mb-1.5">Full Name</label>
                            <div className="relative">
                                <Icon name="user-circle" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                                <input
                                    id="login-name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="input-spiritual pl-11"
                                    placeholder="Enter your name"
                                    required
                                    autoComplete="name"
                                />
                            </div>
                        </div>
                    )}

                    {/* Email */}
                    <div>
                        <label htmlFor="login-email" className="block text-sm font-semibold text-stone-700 mb-1.5">Email</label>
                        <div className="relative">
                            <Icon name="mail" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                            <input
                                id="login-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-spiritual pl-11"
                                placeholder="you@example.com"
                                required
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label htmlFor="login-password" className="block text-sm font-semibold text-stone-700 mb-1.5">Password</label>
                        <div className="relative">
                            <Icon name="lock" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                            <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-spiritual pl-11 pr-11"
                                placeholder={mode === 'signup' ? 'Min. 8 characters' : 'Enter password'}
                                required
                                minLength={mode === 'signup' ? 8 : undefined}
                                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                <Icon name={showPassword ? 'eye-off' : 'eye'} className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Remember Me (login only) */}
                    {mode === 'login' && (
                        <div className="flex items-center gap-2">
                            <input
                                id="remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="w-4 h-4 rounded border-stone-300 text-primary focus:ring-primary/50 cursor-pointer"
                            />
                            <label htmlFor="remember-me" className="text-sm text-stone-600 cursor-pointer select-none">
                                Remember me
                            </label>
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn-primary w-full py-3.5 text-sm uppercase tracking-widest disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <Icon name="lotus" className="w-5 h-5 animate-spin" />
                        ) : (
                            mode === 'login' ? t.login : t.signup
                        )}
                    </button>

                    {/* Divider */}
                    <div className="relative flex items-center gap-4 py-1">
                        <div className="flex-1 h-px bg-stone-200" />
                        <span className="text-xs text-stone-400 uppercase tracking-widest font-semibold">{t.loginOrContinue}</span>
                        <div className="flex-1 h-px bg-stone-200" />
                    </div>

                    {/* Social Login Buttons */}
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            disabled={isSubmitting}
                            className="flex items-center justify-center gap-2 py-3 px-4 bg-white border border-stone-200 rounded-xl hover:bg-stone-50 hover:border-stone-300 transition-all text-sm font-semibold text-stone-700 shadow-sm disabled:opacity-60"
                        >
                            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            {t.loginWithGoogle?.replace('Continue with ', '') || 'Google'}
                        </button>
                        <button
                            type="button"
                            onClick={() => handleSocialLogin('facebook')}
                            disabled={isSubmitting}
                            className="flex items-center justify-center gap-2 py-3 px-4 bg-[#1877F2] text-white border border-[#1877F2] rounded-xl hover:bg-[#166FE5] transition-all text-sm font-semibold shadow-sm disabled:opacity-60"
                        >
                            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                            {t.loginWithFacebook?.replace('Continue with ', '') || 'Facebook'}
                        </button>
                    </div>

                    {/* Mode Toggle */}
                    <p className="text-center text-sm text-stone-500">
                        {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                        <button
                            type="button"
                            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
                            className="text-primary font-semibold hover:text-secondary transition-colors underline underline-offset-2"
                        >
                            {mode === 'login' ? t.signup : t.login}
                        </button>
                    </p>
                </form>
            </div>
        </div>
    );
};
