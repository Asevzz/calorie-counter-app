import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { toast } from 'react-toastify';
import api from '../api';
import { Button } from '../components/common/Button';

// --- Стили ---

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

const ProfilePage = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [goal, setGoal] = useState('maintain');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/profile/');
                setProfile(response.data);
                const baseBmr = calculateBaseBmr(response.data);
                if (response.data.daily_calories_goal < baseBmr - 250) {
                    setGoal('lose');
                } else if (response.data.daily_calories_goal > baseBmr + 250) {
                    setGoal('gain');
                } else {
                    setGoal('maintain');
                }
            } catch (error) {
                toast.error("Не удалось загрузить профиль.");
                console.error("Fetch profile error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const calculateBaseBmr = (data) => {
        if (!data) return 0;
        const { weight, height, age, gender, activity } = data;
        if (!weight || !height || !age || !gender || !activity) return 0;

        const baseCalories = (10 * Number(weight)) + (6.25 * Number(height)) - (5 * Number(age));
        const genderModifier = gender === 'male' ? 5 : -161;
        return (baseCalories + genderModifier) * Number(activity);
    };

    const calculatedCalories = useMemo(() => {
        let bmr = calculateBaseBmr(profile);
        if (bmr === 0) return 0;

        switch (goal) {
            case 'lose': bmr -= 500; break;
            case 'gain': bmr += 500; break;
            default: break;
        }
        return Math.round(bmr);
    }, [profile, goal]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProfile(prev => ({ ...prev, [name]: value }));
    };

    const handleGoalChange = (e, newGoal) => {
        e.preventDefault();
        setGoal(newGoal);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!profile) return;

        const dataToUpdate = {
            ...profile,
            daily_calories_goal: calculatedCalories,
        };

        try {
            await api.put('/profile/', dataToUpdate);
            toast.success("Профиль успешно обновлен!");
        } catch (error) {
            toast.error("Ошибка при обновлении профиля.");
            console.error("Update profile error:", error);
        }
    };

    if (loading) {
        return <PageContainer><h1>Загрузка...</h1></PageContainer>;
    }

    if (!profile) {
        return <PageContainer><h1>Не удалось загрузить данные профиля.</h1></PageContainer>;
    }

    return (
        <PageContainer>
            <FormWrapper>
                <Title>Редактирование профиля</Title>
                <Form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <Input name="height" type="number" value={profile.height} onChange={handleInputChange} placeholder="Рост (см)" required />
                        <Input name="weight" type="number" value={profile.weight} onChange={handleInputChange} placeholder="Вес (кг)" required />
                        <Input name="age" type="number" value={profile.age} onChange={handleInputChange} placeholder="Возраст (лет)" required />
                        <Select name="gender" value={profile.gender} onChange={handleInputChange}>
                            <option value="male">Мужской</option>
                            <option value="female">Женский</option>
                        </Select>
                    </div>

                    <Select name="activity" value={profile.activity} onChange={handleInputChange}>
                        {activityLevels.map(level => (
                            <option key={level.value} value={level.value}>{level.label}</option>
                        ))}
                    </Select>
                    
                    <p style={{textAlign: 'center', margin: '1rem 0 0'}}>Ваша цель:</p>
                    <GoalSelector>
                        <GoalButton type="button" onClick={(e) => handleGoalChange(e, 'lose')} $active={goal === 'lose'}>Похудеть</GoalButton>
                        <GoalButton type="button" onClick={(e) => handleGoalChange(e, 'maintain')} $active={goal === 'maintain'}>Поддерживать</GoalButton>
                        <GoalButton type="button" onClick={(e) => handleGoalChange(e, 'gain')} $active={goal === 'gain'}>Набрать вес</GoalButton>
                    </GoalSelector>

                    <Button type="submit" style={{ marginTop: '1rem' }}>Сохранить изменения</Button>
                </Form>
            </FormWrapper>
        </PageContainer>
    );
};

export default ProfilePage;
