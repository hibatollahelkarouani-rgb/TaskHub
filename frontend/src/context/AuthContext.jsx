import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/me')
        .then((res) => {
          const userData = res.data?.data || res.data?.user || res.data;
          setUser(userData);
        })
        .catch(() => {
          localStorage.removeItem('token');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credentials) => {
    const res = await api.post('/login', credentials);
    const token = res.data.token || res.data.access_token || res.data?.data?.token;
    const userData = res.data.user || res.data?.data?.user || res.data?.data;

    if (token) localStorage.setItem('token', token);
    if (userData && userData.id) {
      setUser(userData);
    } else {
      
      const meRes = await api.get('/me');
      setUser(meRes.data?.data || meRes.data?.user || meRes.data);
    }
    return res.data;
  };

  const register = async (formData) => {
    const res = await api.post('/register', formData);
    const token = res.data.token || res.data.access_token || res.data?.data?.token;
    const userData = res.data.user || res.data?.data?.user || res.data?.data;

    if (token) localStorage.setItem('token', token);
    if (userData && userData.id) {
      setUser(userData);
    } else {
      const meRes = await api.get('/me');
      setUser(meRes.data?.data || meRes.data?.user || meRes.data);
    }
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } catch (err) {
     
    } finally {
      localStorage.removeItem('token');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);