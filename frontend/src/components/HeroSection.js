import React from 'react';
import styled, { keyframes } from 'styled-components';
import { Link } from 'react-router-dom';
import { Button } from './common/Button';
import placeholderImage from '../assets/placeholder.jpg';
import { useAuth } from '../context/AuthContext'; // 1. Импортируем хук useAuth

// --- Стили (без изменений) ---
const fadeIn = keyframes`
  from { opacity: 0; transform: scale(1.05); }
  to { opacity: 1; transform: scale(1); }
`;

const HeroContainer = styled.section`
  height: 80vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  color: white;
  background-image: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${placeholderImage});
  background-size: cover;
  background-position: center;
  animation: ${fadeIn} 1.5s ease-in-out;
`;

const Slogan = styled.h2`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const Info = styled.p`
  font-size: 1.2rem;
  max-width: 600px;
  margin-bottom: 2rem;
`;

// --- Компонент ---
const HeroSection = () => {
  const { isAuthenticated } = useAuth(); // 2. Получаем состояние аутентификации

  // 3. Динамически определяем ссылку для кнопки
  const buttonLink = isAuthenticated ? '/dashboard' : '/login';

  return (
    <HeroContainer>
      <Slogan>Контролируй свое питание. Достигай своих целей.</Slogan>
      <Info>
        Наш сервис поможет вам отслеживать калории, белки, жиры и углеводы,
        чтобы вы могли легко управлять своим рационом и здоровьем.
      </Info>
      <Button as={Link} to={buttonLink}>Начать бесплатно</Button>
    </HeroContainer>
  );
};

export default HeroSection;
