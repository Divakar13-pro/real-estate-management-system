import api from './api';

export const authService = {
  async login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    const { token, name, role, userId, email: userEmail } = res.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify({ name, role, userId, email: userEmail }));
    return res.data;
  },

  async register(name, email, password, role = 'USER') {
    const res = await api.post('/auth/register', { name, email, password, role });
    const { token, name: n, role: r, userId, email: e } = res.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify({ name: n, role: r, userId, email: e }));
    return res.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  getRole() {
    const user = this.getCurrentUser();
    return user?.role || null;
  }
};
