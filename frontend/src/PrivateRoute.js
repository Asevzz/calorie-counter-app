// src/components/common/PrivateRoute.js
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PrivateRoute = () => {
    const { isAuthenticated } = useAuth();

    // Если пользователь авторизован, показываем запрошенный компонент (через <Outlet />).
    // Если нет - перенаправляем его на страницу входа.
    return isAuthenticated ? <Outlet /> : <Navigate to="/login" />;
};

export default PrivateRoute;
