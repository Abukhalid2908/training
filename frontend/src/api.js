import axios from 'axios';

// Create an axios instance with a base URL
const api = axios.create({
    baseURL: '/training', // This ensures all requests are prefixed with /training
});

export default api;
