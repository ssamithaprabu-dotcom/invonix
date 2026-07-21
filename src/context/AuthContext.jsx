import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize from storage on mount
  useEffect(() => {
    const verifyToken = async () => {
      const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token');
      const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
      
      if (storedToken && storedUser) {
        try {
          // Verify with backend
          const response = await fetch('/api/auth/profile', {
            headers: {
              'Authorization': `Bearer ${storedToken}`
            }
          });

          if (response.ok) {
            const data = await response.json();
            if (data.success) {
              setToken(storedToken);
              // Use the fresh user data from backend, or fallback to stored
              setUser(data.data || JSON.parse(storedUser));
            } else {
              logout();
            }
          } else {
            logout();
          }
        } catch (error) {
          logout();
        }
      }
      setLoading(false);
    };

    verifyToken();
  }, []);

  const login = async (email, password, rememberMe) => {
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      // Safely read response text first
      const text = await response.text();
      let data = {};
      
      try {
        if (text) {
          data = JSON.parse(text);
        }
      } catch (err) {
        console.error('JSON Parse Error:', err);
        throw new Error('Invalid response from server');
      }

      if (!response.ok) {
        throw new Error(data.message || `Server error: ${response.status}`);
      }

      if (!data.success) {
        throw new Error(data.message || 'Login failed');
      }

      const responseToken = data.token || data.data?.token;
      const responseUser = data.user || data.data?.user;

      if (!responseToken || !responseUser) {
        throw new Error('Invalid response format from server (missing token or user)');
      }

      setToken(responseToken);
      setUser(responseUser);

      // Store based on rememberMe
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('token', responseToken);
      storage.setItem('user', JSON.stringify(responseUser));

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, setUser, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
