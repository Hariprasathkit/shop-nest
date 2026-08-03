import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import {
  addCartItem as addCartItemRequest,
  clearCart as clearCartRequest,
  getCartItems as getCartItemsRequest,
  hasCartToken,
  removeCartItem as removeCartItemRequest,
  updateCartItem as updateCartItemRequest,
} from '../services/cartApi.js';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, authLoading } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState('');

  const loadCart = useCallback(async () => {
    if (!isAuthenticated) {
      const guestCart = JSON.parse(localStorage.getItem('guestCart')) || [];
      setCartItems(guestCart);
      setCartError('');
      setCartLoading(false);
      return;
    }

    setCartLoading(true);
    setCartError('');

    try {
      const items = await getCartItemsRequest();
      setCartItems(items);
    } catch (error) {
      if (error.response?.status === 401) {
        setCartError('Please login to view your cart.');
      } else {
        setCartError(error.response?.data?.message || 'Unable to load cart.');
      }
      setCartItems([]);
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (authLoading) {
      return;
    }
    loadCart();
  }, [authLoading, loadCart]);

  const addToCart = async (product, quantity = 1) => {
    if (!isAuthenticated) {
      setCartItems((prev) => {
        const existing = prev.find(i => i.productId === product._id);
        let newItems;
        if (existing) {
          newItems = prev.map(i => i.productId === product._id ? { ...i, quantity: i.quantity + quantity } : i);
        } else {
          newItems = [...prev, {
            id: product._id + '-' + Date.now(),
            productId: product._id,
            name: product.name,
            category: product.category || '',
            price: Number(product.price),
            image: product.image || '',
            quantity: Number(quantity),
          }];
        }
        localStorage.setItem('guestCart', JSON.stringify(newItems));
        return newItems;
      });
      return;
    }

    setCartError('');

    try {
      const updatedItem = await addCartItemRequest(product, quantity);
      setCartItems((previousItems) => {
        const existingItem = previousItems.find((item) => item.id === updatedItem.id);

        if (existingItem) {
          return previousItems.map((item) => (item.id === updatedItem.id ? updatedItem : item));
        }

        return [updatedItem, ...previousItems];
      });

      return updatedItem;
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Please login to add items to your cart.'
        : error.response?.data?.message || 'Unable to add item to cart.';
      setCartError(message);
      throw new Error(message);
    }
  };

  const removeFromCart = async (cartItemId) => {
    if (!isAuthenticated) {
      setCartItems((prev) => {
        const newItems = prev.filter(i => i.id !== cartItemId);
        localStorage.setItem('guestCart', JSON.stringify(newItems));
        return newItems;
      });
      return;
    }

    setCartError('');

    try {
      await removeCartItemRequest(cartItemId);
      setCartItems((previousItems) => previousItems.filter((item) => item.id !== cartItemId));
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Please login to view your cart.'
        : error.response?.data?.message || 'Unable to remove item from cart.';
      setCartError(message);
      throw new Error(message);
    }
  };

  const updateQuantity = async (cartItemId, newQuantity) => {
    if (newQuantity < 1) {
      await removeFromCart(cartItemId);
      return;
    }

    if (!isAuthenticated) {
      setCartItems((prev) => {
        const newItems = prev.map(i => i.id === cartItemId ? { ...i, quantity: newQuantity } : i);
        localStorage.setItem('guestCart', JSON.stringify(newItems));
        return newItems;
      });
      return;
    }

    setCartError('');

    try {
      const updatedItem = await updateCartItemRequest(cartItemId, newQuantity);
      setCartItems((previousItems) =>
        previousItems.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
      );
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Please login to view your cart.'
        : error.response?.data?.message || 'Unable to update item quantity.';
      setCartError(message);
      throw new Error(message);
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      localStorage.removeItem('guestCart');
      return;
    }

    setCartError('');

    try {
      await clearCartRequest();
      setCartItems([]);
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Please login to view your cart.'
        : error.response?.data?.message || 'Unable to clear cart.';
      setCartError(message);
      throw new Error(message);
    }
  };

  const cartTotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const cartItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartLoading,
        cartError,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart: loadCart,
        cartTotal,
        cartItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
