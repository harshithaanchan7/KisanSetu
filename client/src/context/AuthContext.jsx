
import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');

      if (token) {
        try {
          const { data } = await axios.get(`${API_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });

          setUser(data);
        } catch (error) {
          localStorage.removeItem('token');
        }
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (phone, otp) => {
    const { data } = await axios.post(
      `${API_URL}/api/auth/verify-otp`,
      { phone, otp }
    );

    localStorage.setItem('token', data.token);
    setUser(data);

    return data;
  };

  const demoLogin = async (role) => {
    const { data } = await axios.post(
      `${API_URL}/api/auth/demo-login`,
      { role }
    );

    localStorage.setItem('token', data.token);
    setUser(data);

    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(prev => ({ ...prev, ...updatedUser }));
  };

  return (
    <AuthContext.Provider
      value={{ user, login, demoLogin, logout, updateUser, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};
