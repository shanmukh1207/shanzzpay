import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

const DataContext = createContext();

export const useData = () => {
  return useContext(DataContext);
};

export const DataProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const SOCKET_URL = API_URL.replace('/api', '');

  // Axios instance with default headers
  const api = axios.create({
    baseURL: API_URL,
    withCredentials: true, // Crucial for sending/receiving cookies
  });

  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        // Token expired or invalid
        logout();
      }
      return Promise.reject(error);
    }
  );

  const fetchTransactions = async () => {
    try {
      const txRes = await api.get('/transactions?limit=10');
      const txList = txRes.data.transactions || txRes.data;
      const mappedTx = txList.map(t => ({ ...t, id: t._id }));
      setTransactions(mappedTx);
    } catch (e) {
      console.error("Error fetching transactions:", e);
    }
  };

  // Load user data on mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Fetch user profile from /me endpoint which reads the cookie
        const meRes = await api.get('/auth/me');
        setUser(meRes.data);
        
        await fetchTransactions();

        // Initialize Socket.io
        const newSocket = io(SOCKET_URL);
        newSocket.on('connect', () => {
          newSocket.emit('join', meRes.data._id);
        });

        newSocket.on('balance_update', (data) => {
          setUser(prev => prev ? { ...prev, balance: prev.balance + data.amount } : prev);
        });

        setSocket(newSocket);
      } catch (error) {
        console.error("Error fetching user data (not logged in):", error);
        setUser(null);
        setTransactions([]);
        if (socket) {
          socket.disconnect();
          setSocket(null);
        }
      }
      setLoading(false);
    };

    fetchUserData();

    return () => {
      if (socket) socket.disconnect();
    };
  }, [SOCKET_URL]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      setUser(res.data);
      await fetchTransactions();

      const newSocket = io(SOCKET_URL);
      newSocket.on('connect', () => {
        newSocket.emit('join', res.data._id);
      });
      newSocket.on('balance_update', (data) => {
        setUser(prev => prev ? { ...prev, balance: prev.balance + data.amount } : prev);
      });
      setSocket(newSocket);

      return res.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to login', { cause: error });
    }
  };

  const register = async (name, email, password, phone) => {
    try {
      const res = await api.post('/auth/register', { name, email, password, phone });
      setUser(res.data);
      await fetchTransactions();

      const newSocket = io(SOCKET_URL);
      newSocket.on('connect', () => {
        newSocket.emit('join', res.data._id);
      });
      newSocket.on('balance_update', (data) => {
        setUser(prev => prev ? { ...prev, balance: prev.balance + data.amount } : prev);
      });
      setSocket(newSocket);

      return res.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to register', { cause: error });
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.error(e);
    }
    setUser(null);
    setTransactions([]);
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
  };

  const updateProfile = async (updatedDetails) => {
    try {
      const res = await api.put('/user', updatedDetails);
      setUser(res.data);
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update profile', { cause: error });
    }
  };

  const addTransaction = async (transaction) => {
    try {
      let newTxn;
      
      if (transaction._skipBackend) {
        // Stripe webhook/confirm endpoint already created it in backend
        newTxn = { ...transaction, id: Date.now().toString(), _id: Date.now().toString() };
      } else {
        const res = await api.post('/transactions', transaction);
        newTxn = { ...res.data, id: res.data._id };
      }
      
      // Update local transaction list
      setTransactions(prev => [newTxn, ...prev]);
      
      // Update user balance locally without refetching profile for speed
      if (user) {
        setUser(prev => ({ ...prev, balance: prev.balance + Number(newTxn.amount) }));
      }
      
      return newTxn;
    } catch (error) {
      // Re-fetch transactions in case a "Failed" transaction was logged by the backend
      await fetchTransactions();
      throw new Error(error.response?.data?.message || 'Failed to create transaction', { cause: error });
    }
  };

  const lookupUser = async (identifier) => {
    try {
      if (!identifier) return { found: false };
      const res = await api.get(`/user/lookup?identifier=${encodeURIComponent(identifier)}`);
      return res.data;
    } catch (error) {
      console.error("Lookup error:", error);
      return { found: false };
    }
  };

  return (
    <DataContext.Provider value={{ user, transactions, loading, login, register, logout, updateProfile, addTransaction, lookupUser, socket, api }}>
      {children}
    </DataContext.Provider>
  );
};
