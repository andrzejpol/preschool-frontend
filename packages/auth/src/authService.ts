import axios from 'axios';

type RegisterData = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

const API_AUTH_URL = 'http://localhost:5042/api/auth';
const API_URL = 'http://localhost:5042/api';

export const login = async (email: string, password: string) => {
  const response = await axios.post(`${API_AUTH_URL}`, {email, password});
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

export const register = async (userData: RegisterData) => {
  const response = await axios.post(`${API_URL}/users/register`, userData);

  return response.data;
}

export const logout = () => {
  localStorage.removeItem('token');
};

export const getToken = () => {
  return localStorage.getItem('token');
}