import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag, CheckCircle, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import toast from 'react-hot-toast';

const CartPage = () => {
    const { cartItems, updateQuantity, removeFromCart, totals, clearCart } = useCart();
    const { user, token } = useAuth();
    const navigate = useNavigate();
    const [placing, setPlacing] = useState(false);

    const handleCheckout = async () => {
        if (!user) {
            toast.error('Please login to place an order');
            return navigate('/auth');
        }
        setPlacing(true);
        try {
            const orderPayload = {
                items: cartItems.map(item => ({
                    productId: item._id,
                    name: item.name,
                    quantity: item.quantity,
                    price: item.price,
                })),
                totalAmount: totals.total,
                deliveryAddress: user.savedAddresses?.[0] || { label: 'Default', address: 'Mumbai, Maharashtra' }
            };
            await api.post('/api/orders', orderPayload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            clearCart();
            toast.success('🎉 Order placed successfully!');
            navigate('/profile?tab=orders');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to place order');
        } finally {
            setPlacing(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <div className="bg-white rounded-3xl p-12 max-w-lg mx-auto shadow-sm border border-slate-100">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                        <ShoppingBag size={40} />
                    </div>
                    <h2 className="text-3xl font-bold mb-4 text-slate-800">Your cart is empty</h2>
                    <p className="text-slate-400 mb-8 text-lg">Looks like you haven't added anything yet.</p>
                    <Link to="/" className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-2xl font-bold hover:bg-primary-hover transition-all shadow-lg shadow-primary/20">
                        Start Shopping <ArrowRight size={20} />
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-black mb-12 flex items-center gap-4">
                My Cart
                <span className="text-lg font-normal text-slate-400 bg-slate-100 px-4 py-1 rounded-full">
                    {cartItems.reduce((a, b) => a + b.quantity, 0)} items
                </span>
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Item List */}
                <div className="lg:col-span-2 space-y-4">
                    {cartItems.map((item) => (
                        <div key={item._id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-5 items-center">
                            <img
                                src={item.image}
                                alt={item.name}
                                className="w-24 h-24 rounded-2xl object-cover bg-slate-50 shrink-0"
                                onError={e => { e.currentTarget.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&q=80'; }}
                            />
                            <div className="flex-1 text-center sm:text-left">
                                <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{item.category}</span>
                                <h3 className="text-lg font-bold text-slate-800 mb-1">{item.name}</h3>
                                <div className="flex items-center justify-center sm:justify-start gap-2">
                                    <span className="text-lg font-black text-slate-900">₹{item.price.toFixed(0)}</span>
                                    <span className="text-slate-400 text-xs">/ {item.unit}</span>
                                </div>
                                {item.dealType === 'b2g1' && (
                                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-lg mt-1">
                                        <Tag size={12} /> Buy 2 Get 1 Applied
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-3 bg-slate-50 p-1.5 rounded-2xl">
                                <button onClick={() => updateQuantity(item._id, -1)} className="w-9 h-9 bg-white rounded-xl shadow-sm flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors">
                                    <Minus size={16} />
                                </button>
                                <span className="text-lg font-bold w-6 text-center">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item._id, 1)} className="w-9 h-9 bg-white rounded-xl shadow-sm flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors">
                                    <Plus size={16} />
                                </button>
                            </div>

                            <button onClick={() => removeFromCart(item._id)} className="text-slate-300 hover:text-red-500 transition-colors p-2">
                                <Trash2 size={22} />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 sticky top-24">
                        <h2 className="text-2xl font-bold mb-8 text-slate-900">Order Summary</h2>
                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between text-slate-500">
                                <span>Subtotal</span>
                                <span className="font-bold text-slate-800">₹{totals.subtotal.toFixed(0)}</span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>Delivery Fee</span>
                                <span className="text-primary font-bold">FREE</span>
                            </div>
                            {totals.savings > 0 && (
                                <div className="flex justify-between text-orange-600 bg-orange-50 p-3 rounded-xl">
                                    <span className="flex items-center gap-2"><Tag size={15} /> Savings</span>
                                    <span className="font-black">-₹{totals.savings.toFixed(0)}</span>
                                </div>
                            )}
                            <div className="pt-4 border-t border-slate-100 flex justify-between items-end">
                                <div className="text-slate-500 font-medium">Total</div>
                                <div className="text-3xl font-black text-slate-900">₹{totals.total.toFixed(0)}</div>
                            </div>
                        </div>

                        <button
                            onClick={handleCheckout}
                            disabled={placing}
                            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary transition-all flex items-center justify-center gap-3 group shadow-xl shadow-slate-200 disabled:opacity-60 active:scale-[.98]"
                        >
                            {placing ? (
                                <><Loader2 size={20} className="animate-spin" /> Placing Order…</>
                            ) : (
                                <><CheckCircle size={20} /> Place Order <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                            )}
                        </button>
                        <p className="text-center text-slate-400 text-xs mt-4">Secure checkout · Free delivery on all orders</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
