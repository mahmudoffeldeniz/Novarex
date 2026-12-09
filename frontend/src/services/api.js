import { BACKEND_ORIGIN } from "./apiOrigin";
import axios from 'axios';
const API = axios.create({ baseURL: `${BACKEND_ORIGIN}/api` });

export function setAuthToken(token) {
  if (token) API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  else delete API.defaults.headers.common['Authorization'];
}

export function register(data){ return API.post('/auth/register', data); }
export function login(data){ return API.post('/auth/login', data); }
export function getCars(){ return API.get('/cars'); }
export function createCar(formData){ return API.post('/cars', formData, { headers:{ 'Content-Type':'multipart/form-data' } }); }
export function editCar(id, formData){ return API.put(`/cars/${id}`, formData, { headers:{ 'Content-Type':'multipart/form-data' } }); }
export function deleteCar(id){ return API.delete(`/cars/${id}`); }
