import axios from 'axios';

const trimTrailingSlash = (value) => value?.replace(/\/+$/, '');

export const API_BASE_URL =
  trimTrailingSlash(import.meta.env.VITE_API_URL) || 'http://localhost:3000';

export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

export const getShopUrl = (shopName) => {
  const encodedShopName = encodeURIComponent(shopName);

  if (typeof window === 'undefined') {
    return `/shop/${encodedShopName}`;
  }

  return `${window.location.origin}/shop/${encodedShopName}`;
};

const api = axios.create({
  baseURL: API_BASE_URL,
});

export default api;
