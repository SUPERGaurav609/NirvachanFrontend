import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nirvachan_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('nirvachan_token');
    if (token && !user) {
      api
        .get('/auth/profile')
        .then((res) => {
          setUser(res.data.user);
          localStorage.setItem('nirvachan_user', JSON.stringify(res.data.user));
        })
        .catch(() => {
          localStorage.removeItem('nirvachan_token');
          localStorage.removeItem('nirvachan_user');
        });
    }
  }, []);

  const login = async (email, password, role) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password, role });
      localStorage.setItem('nirvachan_token', res.data.token);
      localStorage.setItem('nirvachan_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      return res.data.user;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('nirvachan_token');
    localStorage.removeItem('nirvachan_user');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('nirvachan_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
