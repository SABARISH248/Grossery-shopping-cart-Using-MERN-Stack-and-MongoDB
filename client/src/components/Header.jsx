import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, MapPin, Search, Leaf, Menu, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Header = () => {
    const { cartItems } = useCart();
    const { user, logout } = useAuth();
    const [search, setSearch] = useState('');
    
    // Get default address label or location string
    const defaultAddress = user?.savedAddresses?.find(a => a.isDefault);
    const location = defaultAddress 
        ? `${defaultAddress.label}: ${defaultAddress.address}` 
        : 'Mumbai, Maharashtra';
        
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (search.trim()) navigate(`/?search=${search}`);
    };

    return (
        <header className="sticky top-0 z-50 bg-white shadow-sm border-b">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16 gap-4">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 text-primary font-bold text-xl shrink-0">
                        <Leaf className="fill-primary" />
                        <span className="hidden sm:block text-slate-800">FreshCart</span>
                    </Link>

                    {/* Location */}
                    <div className="hidden md:flex items-center gap-2 text-sm text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full cursor-pointer hover:bg-slate-200 transition-colors">
                        <MapPin size={16} className="text-primary" />
                        <span className="max-w-[150px] truncate">{location}</span>
                    </div>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className="flex-1 max-w-xl relative group">
                        <input
                            type="text"
                            placeholder="Search fresh groceries..."
                            className="w-full bg-slate-100 border-none rounded-xl py-2 pl-10 pr-4 focus:ring-2 focus:ring-primary/20 transition-all"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <Search className="absolute left-3 top-2.5 text-slate-400 group-focus-within:text-primary" size={18} />
                    </form>

                    {/* Actions */}
                    <div className="flex items-center gap-2 sm:gap-4">
                        {user ? (
                            <div className="flex items-center gap-2">
                                <Link to="/profile" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                    <User size={22} className="text-slate-700" />
                                </Link>
                                <button onClick={logout} className="text-sm font-medium text-slate-600 hover:text-red-600 hidden sm:block">Logout</button>
                            </div>
                        ) : (
                            <Link to="/auth" className="text-sm font-semibold bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors">
                                Login
                            </Link>
                        )}

                        <Link to="/cart" className="relative p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <ShoppingCart size={22} className="text-slate-700" />
                            {cartItems.length > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                                    {cartItems.reduce((a, b) => a + b.quantity, 0)}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
