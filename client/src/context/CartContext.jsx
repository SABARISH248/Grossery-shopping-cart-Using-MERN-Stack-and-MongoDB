import React, { createContext, useState, useContext, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        const saved = localStorage.getItem('cart');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (product) => {
        setCartItems(prev => {
            const existing = prev.find(item => item._id === product._id);
            if (existing) {
                return prev.map(item => 
                    item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            toast.success(`Added ${product.name} to cart`);
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const updateQuantity = (id, delta) => {
        setCartItems(prev => {
            return prev.map(item => {
                if (item._id === id) {
                    const newQty = item.quantity + delta;
                    return newQty > 0 ? { ...item, quantity: newQty } : item;
                }
                return item;
            }).filter(item => item.quantity > 0);
        });
    };

    const removeFromCart = (id) => {
        setCartItems(prev => prev.filter(item => item._id !== id));
        toast.error('Removed from cart');
    };

    const clearCart = () => {
        setCartItems([]);
        localStorage.removeItem('cart');
    };

    // Deal Logic
    const calculateTotals = () => {
        let subtotal = 0;
        let savings = 0;

        cartItems.forEach(item => {
            let itemPrice = item.price * item.quantity;
            subtotal += itemPrice;

            if (item.dealType === 'b2g1') {
                const freeItems = Math.floor(item.quantity / 3);
                savings += freeItems * item.price;
            } else if (item.dealType === 'discount') {
                savings += (itemPrice * (item.discountValue / 100));
            } else if (item.dealType === 'bulk_discount' && item.quantity >= 5) {
                savings += (itemPrice * (item.discountValue / 100));
            }
        });

        return {
            subtotal,
            savings,
            total: subtotal - savings
        };
    };

    return (
        <CartContext.Provider value={{ 
            cartItems, 
            addToCart, 
            updateQuantity, 
            removeFromCart,
            clearCart,
            totals: calculateTotals() 
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
