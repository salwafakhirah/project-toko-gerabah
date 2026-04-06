// src/contexts/CustomerContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { toast } from 'react-toastify';

const CustomerContext = createContext();

export function CustomerProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  // ==========================================
  // CHECK CUSTOMER SESSION
  // ==========================================
  useEffect(() => {
    checkCustomer();
    loadCart();
  }, []);

  const checkCustomer = async () => {
    const token = localStorage.getItem('customerToken');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const storedCustomer = localStorage.getItem('customer');
      if (storedCustomer) {
        setCustomer(JSON.parse(storedCustomer));
      }
    } catch (error) {
      console.error('❌ [Customer] Check session error:', error);
      localStorage.removeItem('customerToken');
      localStorage.removeItem('customer');
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  };

  const loadCart = () => {
    try {
      const savedCart = localStorage.getItem('customerCart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      setCart([]);
    }
  };

  // ==========================================
  // REGISTER CUSTOMER
  // ==========================================
  const register = async (userData) => {
    console.log('📝 [Customer] Registering:', {
      username: userData.username,
      email: userData.email,
    });

    try {
      const response = await api.post('/api/customers/register', {
        username: userData.username,
        email: userData.email,
        password: userData.password,
        phone: userData.phone || null,
        address: userData.address || null,
      });

      const { accessToken, customer: customerData } = response.data;

      if (!accessToken || !customerData) {
        throw new Error('Invalid response structure');
      }

      localStorage.setItem('customerToken', accessToken);
      localStorage.setItem('customer', JSON.stringify(customerData));
      setCustomer(customerData);

      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

      toast.success('Registrasi berhasil!');
      navigate('/customer/products');
      return { success: true };
    } catch (error) {
      console.error('❌ [Customer] Register error:', error.response?.data);

      if (error.response?.status === 409) {
        toast.error('Email atau username sudah terdaftar');
      } else if (error.response?.status === 400) {
        toast.error(error.response.data?.message || 'Data tidak valid');
      } else {
        toast.error('Registrasi gagal, silakan coba lagi');
      }

      return { success: false };
    }
  };

  // ==========================================
  // LOGIN CUSTOMER
  // ==========================================
  const login = async (email, password) => {
    console.log('🔐 [Customer] Login attempt:', email);

    if (!email || !password) {
      toast.error('Email dan password harus diisi');
      return { success: false };
    }

    try {
      const response = await api.post('/api/customers/login', { email, password });
      const { accessToken, customer: customerData } = response.data;

      if (!accessToken || !customerData) {
        throw new Error('Invalid response structure');
      }

      if (!customerData.role) {
        customerData.role = 'customer';
      }

      localStorage.setItem('customerToken', accessToken);
      localStorage.setItem('customer', JSON.stringify(customerData));
      setCustomer(customerData);

      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

      toast.success('Login berhasil!');
      navigate('/customer/products');

      return {
        success: true,
        role: 'customer',
        user: customerData,
      };
    } catch (error) {
      console.error('❌ [Customer] Login error:', error.response?.data);

      if (error.response?.status === 401) {
        toast.error('Email atau password salah');
      } else {
        toast.error(error.response?.data?.message || 'Login gagal, silakan coba lagi');
      }

      return { success: false };
    }
  };

  // ==========================================
  // LOGOUT CUSTOMER
  // ==========================================
  const logout = () => {
    localStorage.removeItem('customerToken');
    localStorage.removeItem('customer');
    localStorage.removeItem('customerCart');

    setCustomer(null);
    setCart([]);
    navigate('/login');
    toast.success('Logout berhasil');
  };

  // ==========================================
  // CART FUNCTIONS
  // ==========================================
  const addToCart = (product) => {
    if (!product?.id) {
      toast.error('Produk tidak valid');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      let newCart;

      if (existing) {
        newCart = prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
        toast.success(`Jumlah ${product.name} ditambah menjadi ${existing.quantity + 1}`);
      } else {
        newCart = [...prev, { ...product, quantity: 1 }];
        toast.success(`${product.name} ditambahkan ke keranjang`);
      }

      localStorage.setItem('customerCart', JSON.stringify(newCart));
      return newCart;
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => {
      const newCart = prev.filter((item) => item.id !== productId);
      localStorage.setItem('customerCart', JSON.stringify(newCart));
      toast.success('Produk dihapus dari keranjang');
      return newCart;
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }

    setCart((prev) => {
      const newCart = prev.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      );
      localStorage.setItem('customerCart', JSON.stringify(newCart));
      return newCart;
    });
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('customerCart');
    toast.success('Keranjang dikosongkan');
  };

  // ==========================================
  // CHECKOUT (dengan prefix /api)
  // ==========================================
  const checkout = async (customerData) => {
    if (!customer) {
      toast.error('Silakan login terlebih dahulu');
      navigate('/login');
      return { success: false };
    }

    if (cart.length === 0) {
      toast.error('Keranjang belanja kosong');
      return { success: false };
    }

    try {
      const items = cart.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      }));

      const response = await api.post('/api/transactions', {
        customer_id: customer.id,
        items,
        payment_method: customerData?.payment_method || 'cash',
        notes: customerData?.notes || '',
      });

      clearCart();
      toast.success('Checkout berhasil! Pesanan Anda sedang diproses');
      navigate(`/customer/orders/${response.data.data.transaction_id}`);
      return { success: true, transactionId: response.data.data.transaction_id };
    } catch (error) {
      console.error('❌ Checkout error:', error);
      toast.error(error.response?.data?.message || 'Checkout gagal');
      return { success: false };
    }
  };

  // ==========================================
  // COMPUTED VALUES
  // ==========================================
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isAuthenticated = !!customer;

  return (
    <CustomerContext.Provider
      value={{
        customer,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        cart,
        cartTotal,
        cartCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        checkout,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export const useCustomer = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomer must be used within CustomerProvider');
  }
  return context;
};