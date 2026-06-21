import axios from "axios";

const API_URL = "http://localhost:5000/api/employees";

export const getEmployees = (params = {}) => {
    return axios.get(API_URL, { params });
};

export const createEmployee = (data) => {
    return axios.post(API_URL, data);
};

export const updateEmployee = (id, data) => {
    return axios.put(`${API_URL}/${id}`, data);
};

export const deleteEmployee = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
