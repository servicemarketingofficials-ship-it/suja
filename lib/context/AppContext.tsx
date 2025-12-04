'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Locale } from '../i18n/locales';
import { Product } from '../supabase';

type CartItem = {
  product: Product;
  quantity: number;
  selectedOption?: string;
};

type AppContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  cart: CartItem[];
  addToCart: (product: Product, selectedOption?: string) => void;
  removeFromCart: (productId: string, selectedOption?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedOption?: string) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({
  children,
  initialLocale,
}: {
  children: React.ReactNode;
  initialLocale: Locale;
}) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const savedLocale = localStorage.getItem('suja-locale') as Locale;
    if (savedLocale) {
      setLocale(savedLocale);
    }

    const savedCart = localStorage.getItem('suja-cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart:', e);
      }
    }

    const handleLocaleChange = () => {
      const newLocale = localStorage.getItem('suja-locale') as Locale;
      if (newLocale) {
        setLocale(newLocale);
      }
    };

    window.addEventListener('locale-change', handleLocaleChange);
    return () => {
      window.removeEventListener('locale-change', handleLocaleChange);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('suja-cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product, selectedOption?: string) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === product.id &&
          item.selectedOption === selectedOption
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.selectedOption === selectedOption
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1, selectedOption }];
    });
  };

  const removeFromCart = (productId: string, selectedOption?: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.selectedOption === selectedOption
          )
      )
    );
  };

  const updateQuantity = (productId: string, quantity: number, selectedOption?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedOption);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.selectedOption === selectedOption
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const handleSetLocale = (newLocale: Locale) => {
    setLocale(newLocale);
    localStorage.setItem('suja-locale', newLocale);
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale: handleSetLocale,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
