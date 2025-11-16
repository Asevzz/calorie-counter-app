// src/components/Header.js
import React from 'react';
import styled from 'styled-components';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // <-- Импортируем useAuth

const Nav = styled.nav`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background-color: #282c34;
  color: white;
`;

const TitleLink = styled(Link)`
  font-size: 1.5rem;
  color: white;
  text-decoration: none;
  font-weight: bold;
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;

  a, button {
    color: white;
    text-decoration: none;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1rem;
    padding: 8px 12px;
    border-radius: 6px;
    transition: background-color 0.2s;

    &:hover {
        background-color: #4a505a;
    }
  }

  .profile-icon {
    font-size: 1.5rem; /* Можно заменить на иконку */
    border-radius: 50%;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

const Header = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/'); // Перенаправляем на главную после выхода
  };

  return (
    <Nav>
      <TitleLink to="/">CalorieCounter</TitleLink>
      <NavLinks>
        {isAuthenticated ? (
          // Контент для залогиненного пользователя
          <>
            <Link to="/dashboard">Просмотр статистики</Link>
            <Link to="/profile" className="profile-icon" title="Профиль">👤</Link>
            <button onClick={handleLogout}>Выйти</button>
          </>
        ) : (
          // Контент для гостя
          <>
            <Link to="/login">Войти</Link>
            <Link to="/register">Зарегистрироваться</Link>
          </>
        )}
      </NavLinks>
    </Nav>
  );
};

export default Header;
