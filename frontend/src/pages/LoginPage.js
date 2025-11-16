import React, { useState } from 'react';
import styled from 'styled-components';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext'; // 1. Импортируем хук useAuth

// --- Стили (без изменений) ---
const PageContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 4rem 2rem;
  background-color: #f4f4f4;
  min-height: 70vh;
`;

const FormWrapper = styled.div`
  background: white;
  padding: 2.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  text-align: center;
`;

const Title = styled.h2`
  margin-bottom: 2rem;
  color: #333;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const Input = styled.input`
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
`;

const AltLink = styled.p`
  margin-top: 1.5rem;
  font-size: 0.9rem;
  color: #555;

  a {
    color: #4CAF50;
    text-decoration: none;
    font-weight: bold;
  }
`;

// --- Компонент ---
const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth(); // 2. Получаем функцию login из контекста

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/token/', {
        username,
        password,
      } );
      
      // 3. Используем функцию login для обновления глобального состояния и сохранения токена
      login(response.data.access); 
      
      toast.success("Вход выполнен успешно!");
      navigate('/dashboard'); // Перенаправляем на дашборд
    } catch (error) {
      toast.error("Ошибка входа. Проверьте логин или пароль.");
      console.error("Login error:", error);
    }
  };

  return (
    <PageContainer>
      <FormWrapper>
        <Title>Вход в аккаунт</Title>
        <Form onSubmit={handleSubmit}>
          <Input 
            type="text" 
            placeholder="Логин" 
            value={username} 
            onChange={e => setUsername(e.target.value)} 
            required 
          />
          <Input 
            type="password" 
            placeholder="Пароль" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            required 
          />
          <Button type="submit" style={{marginTop: '1rem'}}>Войти</Button>
        </Form>
        <AltLink>
          Еще нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </AltLink>
      </FormWrapper>
    </PageContainer>
  );
};

export default LoginPage;
