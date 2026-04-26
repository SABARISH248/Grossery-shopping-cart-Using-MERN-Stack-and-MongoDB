import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, Eye, EyeOff, Loader2, Leaf, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const AuthPage = () => {
    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.email || !form.password) return toast.error('Please fill in all fields');
        if (mode === 'register' && !form.name) return toast.error('Please enter your name');

        setLoading(true);
        try {
            const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
            const payload = mode === 'login'
                ? { email: form.email, password: form.password }
                : { name: form.name, email: form.email, password: form.password };

            const res = await api.post(endpoint, payload);
            login(res.data.user, res.data.token);
            toast.success(mode === 'login' ? 'Welcome back!' : 'Account created successfully!');
            navigate('/');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 bg-slate-50">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 text-primary font-black text-2xl mb-2">
                        <Leaf className="fill-primary" size={28} />
                        FreshCart
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 mt-4">
                        {mode === 'login' ? 'Welcome back!' : 'Create account'}
                    </h1>
                    <p className="text-slate-400 mt-2 font-medium">
                        {mode === 'login'
                            ? 'Sign in to continue shopping fresh groceries'
                            : 'Join thousands of happy customers'}
                    </p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-3xl shadow-xl shadow-slate-100 border border-slate-100 p-8">
                    {/* Mode Toggle */}
                    <div className="flex bg-slate-100 rounded-2xl p-1 mb-8">
                        <button
                            type="button"
                            onClick={() => setMode('login')}
                            className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${
                                mode === 'login'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode('register')}
                            className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${
                                mode === 'register'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            Create Account
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Name (register only) */}
                        {mode === 'register' && (
                            <div>
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Your full name"
                                        className="w-full bg-slate-50 rounded-2xl py-3.5 pl-10 pr-4 font-semibold text-slate-800 border border-transparent focus:border-primary/30 focus:bg-white focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Email */}
                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    className="w-full bg-slate-50 rounded-2xl py-3.5 pl-10 pr-4 font-semibold text-slate-800 border border-transparent focus:border-primary/30 focus:bg-white focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">
                                Password
                            </label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Enter password"
                                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                                    className="w-full bg-slate-50 rounded-2xl py-3.5 pl-10 pr-12 font-semibold text-slate-800 border border-transparent focus:border-primary/30 focus:bg-white focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(p => !p)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors"
                                >
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-2 bg-slate-900 text-white py-4 rounded-2xl font-bold text-base hover:bg-primary transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl shadow-slate-200 active:scale-[.98]"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-slate-400 text-xs mt-6">
                        By continuing, you agree to FreshCart's{' '}
                        <span className="underline cursor-pointer">Terms</span> &amp;{' '}
                        <span className="underline cursor-pointer">Privacy Policy</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
