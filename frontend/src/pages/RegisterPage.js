import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import styled from 'styled-components';
import { Button } from '../components/common/Button';

// --- Стили ---

const PageContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 4rem 2rem;
  background-color: #f4f4f4;
`;

const FormWrapper = styled.div`
  background: white;
  padding: 2.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 600px;
`;

const Title = styled.h2`
  text-align: center;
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

const Select = styled.select`
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
  background-color: white;
`;

const GoalSelector = styled.div`
  display: flex;
  justify-content: center; // Центрируем группу кнопок
  gap: 10px; // Уменьшаем расстояние между кнопками
  margin: 1rem 0;

  & > button {
    flex: 1; // Каждая кнопка будет занимать равное пространство
    max-width: 150px; // Ограничиваем максимальную ширину, чтобы не растягивались слишком сильно
  }
`;


// ИСПРАВЛЕНО: Используем transient prop `$active`
const GoalButton = styled.button`
  padding: 10px 15px;
  border: 2px solid ${props => props.$active ? '#4CAF50' : '#ccc'};
  background-color: ${props => props.$active ? '#e8f5e9' : 'white'};
  color: ${props => props.$active ? '#2e7d32' : '#333'};
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s ease-in-out;

  &:hover {
    border-color: #4CAF50;
  }
`;

// --- Данные ---

const activityLevels = [
    { label: "Минимальная нагрузка", value: 1.2 },
    { label: "Тренировки 3 раза в неделю", value: 1.38 },
    { label: "Тренировки 5 раз в неделю", value: 1.46 },
    { label: "Интенсивные тренировки 5 раз в неделю", value: 1.55 },
    { label: "Тренировки каждый день", value: 1.64 },
    { label: "Интенсивные тренировки каждый день", value: 1.73 },
    { label: "Ежедневная нагрузка + физ. работа", value: 1.9 },
];

// --- Компонент ---

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        height: '',
        weight: '',
        age: '',
        gender: 'male',
        activity: 1.2,
    });
    const [goal, setGoal] = useState('maintain');
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleGoalChange = (e, newGoal) => {
        e.preventDefault();
        setGoal(newGoal);
    };

    const calculatedCalories = useMemo(() => {
        const { weight, height, age, gender, activity } = formData;
        if (!weight || !height || !age) return 0;

        const baseCalories = (10 * Number(weight)) + (6.25 * Number(height)) - (5 * Number(age));
        const genderModifier = gender === 'male' ? 5 : -161;
        let bmr = (baseCalories + genderModifier) * Number(activity);

        switch (goal) {
            case 'lose': bmr -= 500; break;
            case 'gain': bmr += 500; break;
            default: break;
        }
        
        return Math.round(bmr);
    }, [formData, goal]);

    // ИСПРАВЛЕНО: Логика отправки данных
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (calculatedCalories <= 0) {
            toast.error("Пожалуйста, заполните все поля корректно.");
            return;
        }

        const finalData = {
            username: formData.username,
            email: formData.email,
            password: formData.password,
            profile: {
                height: formData.height,
                weight: formData.weight,
                age: formData.age,
                gender: formData.gender,
                activity: parseFloat(formData.activity),
                daily_calories_goal: calculatedCalories,
            }
        };

        try {
            await axios.post('http://127.0.0.1:8000/api/register/', finalData );
            toast.success("Аккаунт успешно создан!");
            navigate('/login');
        } catch (error) {
            if (error.response && error.response.data) {
                const errors = error.response.data;
                const errorMessages = Object.entries(errors)
                    .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
                    .join('\n');
                toast.error(<div><pre style={{whiteSpace: 'pre-wrap'}}>{errorMessages}</pre></div>);
            } else {
                toast.error("Произошла сетевая ошибка. Проверьте, запущен ли бэкенд.");
            }
            console.error("Registration error:", error);
        }
    };

    return (
        <PageContainer>
            <FormWrapper>
                <Title>Создать аккаунт</Title>
                <Form onSubmit={handleSubmit}>
                    <Input name="username" type="text" placeholder="Логин" onChange={handleInputChange} required />
                    <Input name="email" type="email" placeholder="Электронная почта" onChange={handleInputChange} required />
                    <Input name="password" type="password" placeholder="Пароль" onChange={handleInputChange} required />
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <Input name="height" type="number" placeholder="Рост (см)" onChange={handleInputChange} required />
                        <Input name="weight" type="number" placeholder="Вес (кг)" onChange={handleInputChange} required />
                        <Input name="age" type="number" placeholder="Возраст (лет)" onChange={handleInputChange} required />
                        <Select name="gender" value={formData.gender} onChange={handleInputChange}>
                            <option value="male">Мужской</option>
                            <option value="female">Женский</option>
                        </Select>
                    </div>
                    
                    <Select name="activity" value={formData.activity} onChange={handleInputChange}>
                        {activityLevels.map(level => (
                            <option key={level.value} value={level.value}>{level.label}</option>
                        ))}
                    </Select>

                    <p style={{textAlign: 'center', margin: '1rem 0 0'}}>Ваша цель:</p>
                    <GoalSelector>
                        {/* ИСПРАВЛЕНО: Используем $active */}
                        <GoalButton type="button" onClick={(e) => handleGoalChange(e, 'lose')} $active={goal === 'lose'}>Похудеть</GoalButton>
                        <GoalButton type="button" onClick={(e) => handleGoalChange(e, 'maintain')} $active={goal === 'maintain'}>Поддерживать</GoalButton>
                        <GoalButton type="button" onClick={(e) => handleGoalChange(e, 'gain')} $active={goal === 'gain'}>Набрать вес</GoalButton>
                    </GoalSelector>
                    <Button type="submit" style={{marginTop: '1rem'}}>Зарегистрироваться</Button>
                </Form>
            </FormWrapper>
        </PageContainer>
    );
};

export default RegisterPage;
