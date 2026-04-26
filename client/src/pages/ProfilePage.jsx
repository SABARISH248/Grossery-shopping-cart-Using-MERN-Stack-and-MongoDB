import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import {
    User, Phone, Mail, MapPin, Plus, Trash2, Save,
    ArrowLeft, CheckCircle, Package, Clock, Truck, BadgeCheck, X
} from 'lucide-react';
import toast from 'react-hot-toast';

// Status badge config
const STATUS = {
    payment_pending: { label: 'Payment Pending', color: 'bg-orange-100 text-orange-700', icon: Clock },
    pending:    { label: 'Pending',    color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    processing: { label: 'Processing', color: 'bg-blue-100 text-blue-700',   icon: Package },
    shipped:    { label: 'Shipped',    color: 'bg-purple-100 text-purple-700', icon: Truck },
    delivered:  { label: 'Delivered',  color: 'bg-green-100 text-green-700',  icon: BadgeCheck },
    cancelled:  { label: 'Cancelled',  color: 'bg-red-100 text-red-700',      icon: X },
};

const ProfilePage = () => {
    const { user, login, token } = useAuth();
    const navigate = useNavigate();

    // Controlled form state
    const [form, setForm] = useState({ name: '', email: '', phone: '' });
    const [addresses, setAddresses] = useState([]);
    const [newAddress, setNewAddress] = useState({ label: '', address: '' });
    const [saved, setSaved] = useState(false);

    // Orders state
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(true);

    // Active tab
    const [tab, setTab] = useState('profile'); // 'profile' | 'orders'

    useEffect(() => {
        if (user) {
            setForm({ name: user.name || '', email: user.email || '', phone: user.phone || '' });
            setAddresses(user.savedAddresses || []);
        }
        
        // Handle tab parameter from URL
        const params = new URLSearchParams(window.location.search);
        const urlTab = params.get('tab');
        if (urlTab && ['profile', 'orders'].includes(urlTab)) {
            setTab(urlTab);
        }
    }, [user]);

    useEffect(() => {
        if (token) fetchOrders();
    }, [token]);

    const fetchOrders = async () => {
        setOrdersLoading(true);
        try {
            const res = await api.get('/api/orders/my', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(res.data);
        } catch (_) {
            setOrders([]);
        } finally {
            setOrdersLoading(false);
        }
    };

    const handleChange = (e) =>
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleAddressChange = (e) =>
        setNewAddress(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleAddAddress = () => {
        if (!newAddress.label.trim() || !newAddress.address.trim())
            return toast.error('Fill in both label and address');
        setAddresses(prev => [...prev, { ...newAddress, isDefault: prev.length === 0 }]);
        setNewAddress({ label: '', address: '' });
        toast.success('Address added!');
    };

    const handleRemoveAddress = (idx) =>
        setAddresses(prev => prev.filter((_, i) => i !== idx));

    const handleSetDefault = (idx) =>
        setAddresses(prev => prev.map((a, i) => ({ ...a, isDefault: i === idx })));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return toast.error('Name is required');
        
        try {
            const res = await axios.put('http://localhost:5001/api/auth/profile', {
                ...form,
                savedAddresses: addresses
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            login(res.data.user, token);
            setSaved(true);
            toast.success('Profile saved successfully!');
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update profile');
        }
    };

    if (!user) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <div className="bg-white rounded-3xl p-12 max-w-md mx-auto shadow-sm border border-slate-100">
                    <User size={48} className="mx-auto text-slate-300 mb-4" />
                    <h2 className="text-2xl font-bold mb-4">You are not logged in</h2>
                    <button onClick={() => navigate('/auth')} className="bg-primary text-white px-8 py-3 rounded-2xl font-bold hover:bg-primary-hover transition-all">
                        Login Now
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-10 max-w-3xl">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 font-semibold hover:text-slate-700 mb-8 transition-colors">
                <ArrowLeft size={18} /> Back
            </button>

            {/* Header */}
            <div className="flex items-center gap-5 mb-10">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-emerald-200">
                    {(form.name || 'U')[0].toUpperCase()}
                </div>
                <div>
                    <h1 className="text-3xl font-black text-slate-900">{form.name || 'Your Profile'}</h1>
                    <p className="text-slate-400 font-medium">{form.phone || form.email || 'FreshCart Member'}</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex bg-slate-100 rounded-2xl p-1 mb-8">
                {['profile', 'orders'].map(t => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`flex-1 py-2.5 rounded-xl font-bold text-sm capitalize transition-all ${
                            tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        {t === 'profile' ? '👤 Profile' : '📦 Order History'}
                    </button>
                ))}
            </div>

            {/* ── PROFILE TAB ─────────────────────────────────────── */}
            {tab === 'profile' && (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Personal Details */}
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                        <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3">
                            <span className="w-8 h-8 bg-primary/10 text-primary rounded-xl flex items-center justify-center"><User size={16} /></span>
                            Personal Details
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            {/* Name */}
                            <div className="sm:col-span-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">Full Name</label>
                                <div className="relative">
                                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                                    <input type="text" name="name" value={form.name} onChange={handleChange}
                                        placeholder="Your full name"
                                        className="w-full bg-slate-50 rounded-2xl py-3.5 pl-10 pr-4 font-semibold text-slate-800 border border-transparent focus:border-primary/30 focus:bg-white focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                                    />
                                </div>
                            </div>
                            {/* Phone */}
                            <div>
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">Phone Number</label>
                                <div className="relative">
                                    <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                                    <input type="tel" name="phone" value={form.phone} onChange={handleChange}
                                        placeholder="+91 XXXXX XXXXX"
                                        className="w-full bg-slate-50 rounded-2xl py-3.5 pl-10 pr-4 font-semibold text-slate-800 border border-transparent focus:border-primary/30 focus:bg-white focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                                    />
                                </div>
                            </div>
                            {/* Email */}
                            <div>
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">Email Address</label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                                    <input type="email" name="email" value={form.email} onChange={handleChange}
                                        placeholder="you@example.com"
                                        className="w-full bg-slate-50 rounded-2xl py-3.5 pl-10 pr-4 font-semibold text-slate-800 border border-transparent focus:border-primary/30 focus:bg-white focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Saved Addresses */}
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                        <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3">
                            <span className="w-8 h-8 bg-orange-100 text-orange-500 rounded-xl flex items-center justify-center"><MapPin size={16} /></span>
                            Saved Addresses
                        </h2>
                        <div className="space-y-3 mb-5">
                            {addresses.length === 0 && (
                                <p className="text-slate-400 text-sm text-center py-4 border-2 border-dashed border-slate-100 rounded-2xl">No addresses saved yet</p>
                            )}
                            {addresses.map((addr, idx) => (
                                <div key={idx} className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${addr.isDefault ? 'border-primary/30 bg-primary/5' : 'border-slate-100 bg-slate-50'}`}>
                                    <MapPin size={18} className={addr.isDefault ? 'text-primary' : 'text-slate-400'} />
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-black text-slate-700 text-sm">{addr.label}</span>
                                            {addr.isDefault && <span className="text-[10px] font-black text-primary bg-primary/10 px-2 py-0.5 rounded-full uppercase tracking-widest">Default</span>}
                                        </div>
                                        <p className="text-slate-500 text-sm mt-0.5">{addr.address}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {!addr.isDefault && (
                                            <button type="button" onClick={() => handleSetDefault(idx)} className="text-xs font-bold text-primary hover:underline">Set Default</button>
                                        )}
                                        <button type="button" onClick={() => handleRemoveAddress(idx)} className="text-slate-300 hover:text-red-500 transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Add New Address</p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <input type="text" name="label" value={newAddress.label} onChange={handleAddressChange}
                                    placeholder="Label (Home, Work…)"
                                    className="bg-white border border-slate-200 focus:border-primary/40 rounded-xl py-3 px-4 text-sm font-semibold text-slate-700 outline-none transition-all"
                                />
                                <input type="text" name="address" value={newAddress.address} onChange={handleAddressChange}
                                    placeholder="Full address, City, PIN"
                                    className="sm:col-span-2 bg-white border border-slate-200 focus:border-primary/40 rounded-xl py-3 px-4 text-sm font-semibold text-slate-700 outline-none transition-all"
                                />
                            </div>
                            <button type="button" onClick={handleAddAddress} className="mt-3 flex items-center gap-2 text-primary font-bold text-sm hover:underline">
                                <Plus size={16} /> Add Address
                            </button>
                        </div>
                    </div>

                    {/* Save Button */}
                    <button type="submit"
                        className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-xl ${
                            saved ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-slate-900 text-white hover:bg-primary shadow-slate-200'
                        }`}
                    >
                        {saved ? <><CheckCircle size={22} /> Saved!</> : <><Save size={22} /> Save Changes</>}
                    </button>
                </form>
            )}

            {/* ── ORDERS TAB ──────────────────────────────────────── */}
            {tab === 'orders' && (
                <div className="space-y-5">
                    {ordersLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="bg-white rounded-3xl h-32 animate-pulse border border-slate-100" />
                            ))}
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="bg-white rounded-3xl p-16 text-center border border-dashed border-slate-200">
                            <Package size={48} className="mx-auto text-slate-200 mb-4" />
                            <h3 className="text-xl font-bold text-slate-600 mb-2">No orders yet</h3>
                            <p className="text-slate-400 mb-6">Your past orders will appear here after checkout.</p>
                            <button onClick={() => navigate('/')} className="bg-primary text-white px-8 py-3 rounded-2xl font-bold hover:bg-primary-hover transition-all">
                                Start Shopping
                            </button>
                        </div>
                    ) : (
                        orders.map(order => {
                            const s = STATUS[order.status] || STATUS.pending;
                            const Icon = s.icon;
                            return (
                                <div key={order._id} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                                    {/* Order header */}
                                    <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Order ID</p>
                                            <p className="font-black text-slate-700 text-sm font-mono">#{order._id.slice(-8).toUpperCase()}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Date</p>
                                            <p className="font-bold text-slate-600 text-sm">
                                                {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total</p>
                                            <p className="font-black text-slate-900 text-lg">₹{order.totalAmount.toFixed(0)}</p>
                                        </div>
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black ${s.color}`}>
                                            <Icon size={13} /> {s.label}
                                        </span>
                                    </div>

                                    {/* Items */}
                                    <div className="border-t border-slate-50 pt-4 space-y-2">
                                        {order.items.map((item, i) => (
                                            <div key={i} className="flex justify-between items-center text-sm">
                                                <span className="text-slate-700 font-semibold">{item.name}</span>
                                                <span className="text-slate-500">
                                                    {item.quantity} × ₹{item.price.toFixed(0)}
                                                    <span className="ml-3 font-black text-slate-800">= ₹{(item.quantity * item.price).toFixed(0)}</span>
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Address */}
                                    {order.deliveryAddress?.address && (
                                        <div className="mt-4 pt-4 border-t border-slate-50 flex items-start gap-2 text-sm text-slate-400">
                                            <MapPin size={14} className="mt-0.5 shrink-0" />
                                            <span>{order.deliveryAddress.address}</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
};

export default ProfilePage;
