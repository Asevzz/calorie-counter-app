// src/context/AuthContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';

// 1. Создаем контекст
const AuthContext = createContext(null);

// 2. Создаем провайдер - компонент, который будет "оборачивать" наше приложение
export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // При загрузке приложения проверяем, есть ли токен в localStorage
    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            setIsAuthenticated(true);
        }
    }, []);

    const login = (token) => {
        localStorage.setItem('authToken', token);
        setIsAuthenticated(true);
    };

    const logout = () => {
        localStorage.removeItem('authToken');
        setIsAuthenticated(false);
    };

    // Передаем состояние и функции в value
    const value = {
        isAuthenticated,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// 3. Создаем кастомный хук для удобного использования контекста
export const useAuth = () => {
    return useContext(AuthContext);
};
