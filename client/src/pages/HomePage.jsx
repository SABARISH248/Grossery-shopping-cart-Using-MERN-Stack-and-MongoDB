import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { ShoppingCart, Star, Tag, ChevronRight, Zap, Gift } from 'lucide-react';
import { useCart } from '../context/CartContext';

// Reliable image fallbacks per category
const FALLBACK_IMAGES = {
    Fruits: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&q=80',
    Vegetables: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=80',
    Dairy: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80',
    Bakery: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80',
    Snacks: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400&q=80',
    Beverages: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&q=80',
    default: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80',
};

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [weeklyDeals, setWeeklyDeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();

    const categories = [
        { name: 'All',        icon: '🛒' },
        { name: 'Fruits',     icon: '🍎' },
        { name: 'Vegetables', icon: '🥦' },
        { name: 'Dairy',      icon: '🥛' },
        { name: 'Bakery',     icon: '🍞' },
        { name: 'Snacks',     icon: '🍿' },
        { name: 'Beverages',  icon: '🧃' },
    ];

    const currentCategory = searchParams.get('category') || 'All';
    const searchQuery = searchParams.get('search') || '';

    useEffect(() => {
        fetchProducts();
        fetchWeeklyDeals();
    }, [searchParams]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const params = {};
            if (currentCategory !== 'All') params.category = currentCategory;
            if (searchQuery) params.search = searchQuery;
            const res = await api.get('/api/products', { params });
            setProducts(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchWeeklyDeals = async () => {
        try {
            const res = await api.get('/api/products', { params: { isWeeklyDeal: true } });
            setWeeklyDeals(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    // Use React Router navigate instead of window.location
    const handleCategoryClick = (cat) => {
        if (cat === 'All') {
            navigate('/');
        } else {
            navigate(`/?category=${cat}`);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Hero Section */}
            {!searchQuery && currentCategory === 'All' && (
                <div className="relative rounded-[40px] overflow-hidden mb-16 bg-gradient-to-br from-emerald-900 to-emerald-700 text-white p-10 sm:p-20 shadow-2xl shadow-emerald-200">
                    <div className="relative z-10 max-w-2xl">
                        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md text-emerald-300 px-4 py-2 rounded-full text-sm font-bold mb-6 border border-white/10">
                            <Zap size={16} fill="currentColor" />
                            Flash Sale: 50% Off on First Order
                        </div>
                        <h1 className="text-5xl sm:text-7xl font-black mb-8 leading-[1.1]">
                            Freshness <br /> at Your <span className="text-emerald-400 underline decoration-wavy underline-offset-8">Doorstep.</span>
                        </h1>
                        <p className="text-emerald-100/70 mb-10 text-xl leading-relaxed">
                            Premium organic groceries delivered within 30 minutes. <br className="hidden sm:block" />
                            Experience the farm-to-table difference.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <button
                                onClick={() => handleCategoryClick('Fruits')}
                                className="bg-white text-emerald-900 px-10 py-4 rounded-2xl font-black text-lg hover:bg-emerald-50 transition-all shadow-xl shadow-black/10 flex items-center gap-2"
                            >
                                Shop Now <ChevronRight size={20} />
                            </button>
                            <button
                                onClick={() => document.getElementById('weekly-deals')?.scrollIntoView({ behavior: 'smooth' })}
                                className="bg-emerald-800/50 backdrop-blur-md text-white border border-white/20 px-10 py-4 rounded-2xl font-bold text-lg hover:bg-emerald-800 transition-all"
                            >
                                View Offers
                            </button>
                        </div>
                    </div>
                    <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-emerald-500/20 rounded-full blur-[100px]" />
                </div>
            )}

            {/* Weekly Deals Carousel */}
            {!searchQuery && weeklyDeals.length > 0 && (
                <div id="weekly-deals" className="mb-16">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-3xl font-black text-slate-900 flex items-center gap-3">
                            <Tag className="text-orange-500" />
                            Weekly Deals
                        </h2>
                        <button className="text-primary font-bold hover:underline flex items-center gap-1 text-sm">
                            View All <ChevronRight size={18} />
                        </button>
                    </div>
                    <div className="flex gap-6 overflow-x-auto pb-4" style={{ scrollbarWidth: 'none' }}>
                        {weeklyDeals.map(product => (
                            <div key={product._id} className="min-w-[280px] sm:min-w-[300px]">
                                <ProductCard product={product} addToCart={addToCart} isCompact />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* B2G1 Banner */}
            {!searchQuery && (
                <div className="mb-12 bg-gradient-to-r from-orange-500 to-pink-500 rounded-[32px] p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl shadow-orange-200">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Gift size={28} />
                            <h3 className="text-2xl font-black">Buy 2, Get 1 Absolutely Free!</h3>
                        </div>
                        <p className="text-white/80 font-medium">On selected Fruits, Dairy & Bakery products. Limited time offer!</p>
                    </div>
                    <button
                        onClick={() => handleCategoryClick('Fruits')}
                        className="bg-white text-orange-600 px-8 py-3 rounded-2xl font-black hover:bg-orange-50 transition-all whitespace-nowrap"
                    >
                        Grab the Deal →
                    </button>
                </div>
            )}

            {/* Categories */}
            <div className="mb-12">
                <h2 className="text-2xl font-black text-slate-900 mb-6">Browse Categories</h2>
                <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
                    {categories.map((cat) => (
                        <button
                            key={cat.name}
                            onClick={() => handleCategoryClick(cat.name)}
                            className={`flex flex-col items-center justify-center min-w-[100px] h-[110px] rounded-[28px] transition-all duration-300 ${
                                currentCategory === cat.name
                                    ? 'bg-primary text-white shadow-xl shadow-primary/30 scale-105'
                                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100 shadow-sm hover:shadow-md'
                            }`}
                        >
                            <span className="text-3xl mb-2">{cat.icon}</span>
                            <span className="font-bold text-xs">{cat.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Product Grid */}
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-slate-900">
                    {searchQuery
                        ? `Results for "${searchQuery}"`
                        : currentCategory === 'All'
                        ? 'Everything Fresh'
                        : currentCategory}
                </h2>
                <span className="text-slate-400 font-bold bg-slate-100 px-4 py-1 rounded-full text-sm">
                    {products.length} Products
                </span>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                        <div key={i} className="bg-white rounded-[32px] h-[380px] animate-pulse border border-slate-100 shadow-sm" />
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-slate-200">
                    <p className="text-slate-400 text-xl font-medium">No products found.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {products.map(product => (
                        <ProductCard key={product._id} product={product} addToCart={addToCart} />
                    ))}
                </div>
            )}
        </div>
    );
};

/* ── Product Card Component ─────────────────────────────── */
const ProductCard = ({ product, addToCart, isCompact }) => {
    const fallback = FALLBACK_IMAGES[product.category] || FALLBACK_IMAGES.default;

    return (
        <div className={`group bg-white rounded-[32px] overflow-hidden border border-slate-100 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 flex flex-col relative ${isCompact ? '' : ''}`}>

            {/* B2G1 bounce icon */}
            {product.dealType === 'b2g1' && (
                <div className="absolute top-4 right-4 z-10 bg-orange-500 text-white p-2 rounded-2xl shadow-lg shadow-orange-200 animate-bounce">
                    <Gift size={18} />
                </div>
            )}

            {/* Image */}
            <div className="relative h-56 overflow-hidden bg-slate-50">
                <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    onError={(e) => { e.currentTarget.src = fallback; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* Deal badge */}
                {product.dealType && product.dealType !== 'none' && (
                    <div className="absolute top-4 left-4">
                        <div className="bg-white/90 backdrop-blur-md text-slate-900 text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                            <Tag size={11} className="text-primary" />
                            {product.dealType === 'b2g1'
                                ? 'Buy 2 Get 1'
                                : product.discountValue
                                ? `${product.discountValue}% OFF`
                                : 'Deal'}
                        </div>
                    </div>
                )}
            </div>

            {/* Info */}
            <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-black text-primary uppercase tracking-[0.18em]">{product.category}</span>
                    <div className="flex items-center gap-1 text-orange-400 bg-orange-50 px-2 py-0.5 rounded-full">
                        <Star size={11} fill="currentColor" />
                        <span className="text-[10px] font-black">4.9</span>
                    </div>
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-1 group-hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
                <p className="text-slate-400 text-xs mb-4 font-medium line-clamp-2 leading-relaxed">{product.description}</p>

                <div className="mt-auto flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl font-black text-slate-900">₹{product.price.toFixed(0)}</span>
                            {product.dealType === 'discount' && product.discountValue && (
                                <span className="text-slate-300 text-xs line-through font-bold">
                                    ₹{(product.price * (1 + product.discountValue / 100)).toFixed(0)}
                                </span>
                            )}
                        </div>
                        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">per {product.unit}</span>
                    </div>
                    <button
                        onClick={() => addToCart(product)}
                        className="bg-slate-900 text-white w-11 h-11 rounded-2xl flex items-center justify-center hover:bg-primary transition-all duration-300 group-hover:shadow-xl group-hover:shadow-primary/30 active:scale-90"
                    >
                        <ShoppingCart size={18} />
                    </button>
                </div>
            </div>

            {/* B2G1 footer panel */}
            {product.dealType === 'b2g1' && (
                <div className="bg-orange-50 py-2 px-4 text-center border-t border-orange-100 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                    <span className="text-[10px] font-black uppercase tracking-widest">Buy 2 Items &amp; Get 1 Absolutely Free</span>
                </div>
            )}
        </div>
    );
};

export default HomePage;
