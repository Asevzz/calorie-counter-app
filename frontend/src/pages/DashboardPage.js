import React, { useState, useMemo, useEffect } from 'react';
import styled from 'styled-components';
import { Doughnut, Line } from 'react-chartjs-2';
import { 
    Chart as ChartJS, 
    ArcElement, 
    Tooltip, 
    Legend,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
} from 'chart.js';
import DatePicker, { registerLocale } from 'react-datepicker';
import ru from 'date-fns/locale/ru';
import "react-datepicker/dist/react-datepicker.css";
import { Button } from '../components/common/Button';
import Modal from '../components/common/Modal';
import { FaCalendarAlt, FaChevronLeft, FaChevronRight, FaEdit, FaTrash } from 'react-icons/fa';
import api from '../api';

// Регистрация компонентов Chart.js для обоих типов графиков
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title);
// Регистрация русской локали для календаря
registerLocale('ru', ru);

// --- Стили ---
// (Все стили, которые мы создали ранее, собраны здесь)
const DashboardContainer = styled.div`
  padding: 2rem;
  background-color: #f9f9f9;
`;

const CenteredWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const TopSection = styled.div`
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
  align-items: flex-start;
`;

const ChartContainer = styled.div`
  flex: 2;
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  position: relative;
  height: 350px;
`;

const CaloriesText = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;

  span {
    display: block;
    font-size: 1rem;
    font-weight: normal;
    color: #666;
  }
`;

const NutrientsContainer = styled.div`
  flex: 1;
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const NutrientItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1.1rem;
  
  .name { font-weight: bold; color: #555; }
  .value { font-weight: bold; color: #333; }
`;

const ProductsSection = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
`;

const ProductsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ProductList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const ProductItem = styled.li`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #f0f0f0;
  &:last-child { border-bottom: none; }
`;

const ProductInfo = styled.div`
  flex-grow: 1;
`;

const ProductActions = styled.div`
  display: flex;
  gap: 1rem;
  button {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.1rem;
    color: #aaa;
    &:hover { color: #333; }
  }
`;

const DateNavigator = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 2rem;
  font-size: 1.2rem;
  font-weight: bold;
`;

const NavButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.5rem;
  color: #555;
  &:hover { color: #000; }
`;

const DatePickerWrapper = styled.div`
  .react-datepicker-wrapper { display: inline-block; }
  .react-datepicker__input-container input { display: none; }
`;

const EmptyProductsText = styled.p`
  text-align: center;
  color: #888;
  margin-top: 2rem;
`;

const ModalTitle = styled.h3`
  margin-top: 0;
  margin-bottom: 1.5rem;
`;

const ModalForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ModalInput = styled.input`
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

// --- Основной компонент ---
const DashboardPage = () => {
    const [dailyGoal, setDailyGoal] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false); // Состояние для окна аналитики
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [foodLog, setFoodLog] = useState({});
    const [editingProduct, setEditingProduct] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/profile/');
                setDailyGoal(Math.round(response.data.daily_calories_goal));
            } catch (error) {
                console.error("Не удалось загрузить норму калорий", error);
            }
        };
        fetchProfile();
    }, []);

    const productsForSelectedDate = useMemo(() => {
        const dateKey = selectedDate.toISOString().split('T')[0];
        return foodLog[dateKey] || [];
    }, [foodLog, selectedDate]);

    const handleAddOrUpdateProduct = (productData) => {
        const dateKey = selectedDate.toISOString().split('T')[0];
        const currentProducts = foodLog[dateKey] || [];
        let updatedProducts;

        if (editingProduct) {
            updatedProducts = currentProducts.map(p =>
                p.id === editingProduct.id ? { ...p, ...productData } : p
            );
        } else {
            const newProduct = { ...productData, id: Date.now() };
            updatedProducts = [...currentProducts, newProduct];
        }
        setFoodLog(prev => ({ ...prev, [dateKey]: updatedProducts }));
    };

    const handleDeleteProduct = (productId) => {
        if (window.confirm("Вы уверены, что хотите удалить этот продукт?")) {
            const dateKey = selectedDate.toISOString().split('T')[0];
            const currentProducts = foodLog[dateKey] || [];
            const updatedProducts = currentProducts.filter(p => p.id !== productId);
            setFoodLog(prev => ({ ...prev, [dateKey]: updatedProducts }));
        }
    };

    const openAddModal = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const { consumedCalories, totalNutrients } = useMemo(() => {
        const totals = productsForSelectedDate.reduce((acc, product) => {
            acc.calories += product.calories;
            acc.proteins += product.proteins;
            acc.fats += product.fats;
            acc.carbs += product.carbs;
            return acc;
        }, { calories: 0, proteins: 0, fats: 0, carbs: 0 });

        return {
            consumedCalories: Math.round(totals.calories),
            totalNutrients: {
                proteins: Math.round(totals.proteins),
                fats: Math.round(totals.fats),
                carbs: Math.round(totals.carbs),
            }
        };
    }, [productsForSelectedDate]);

    const changeDate = (days) => {
        setSelectedDate(prevDate => {
            const newDate = new Date(prevDate);
            newDate.setDate(newDate.getDate() + days);
            return newDate;
        });
    };

    const formatDate = (date) => {
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) return 'Сегодня';
        if (date.toDateString() === yesterday.toDateString()) return 'Вчера';
        
        return date.toLocaleDateString('ru-RU', { month: 'long', day: 'numeric' });
    };

    const chartData = {
        datasets: [{
            data: [consumedCalories, Math.max(0, dailyGoal - consumedCalories)],
            backgroundColor: ['#4CAF50', '#f0f0f0'],
            borderColor: ['#ffffff', '#ffffff'],
            borderWidth: 2,
        }],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
    };

    return (
        <DashboardContainer>
            <DateNavigator>
                <NavButton onClick={() => changeDate(-1)}><FaChevronLeft /></NavButton>
                <span>{formatDate(selectedDate)}</span>
                <NavButton onClick={() => changeDate(1)}><FaChevronRight /></NavButton>
                <DatePickerWrapper>
                    <DatePicker
                        selected={selectedDate}
                        onChange={(date) => setSelectedDate(date)}
                        customInput={<NavButton><FaCalendarAlt /></NavButton>}
                        locale="ru"
                    />
                </DatePickerWrapper>
            </DateNavigator>

            <CenteredWrapper>
                <TopSection>
                    <ChartContainer>
                        <Doughnut data={chartData} options={chartOptions} />
                        <CaloriesText>
                            {consumedCalories}
                            <span>из {dailyGoal} ккал</span>
                        </CaloriesText>
                    </ChartContainer>
                    <NutrientsContainer>
                        <NutrientItem><span className="name">Белки</span><span className="value">{totalNutrients.proteins} г</span></NutrientItem>
                        <NutrientItem><span className="name">Жиры</span><span className="value">{totalNutrients.fats} г</span></NutrientItem>
                        <NutrientItem><span className="name">Углеводы</span><span className="value">{totalNutrients.carbs} г</span></NutrientItem>
                    </NutrientsContainer>
                </TopSection>

                <ProductsSection>
                    <ProductsHeader>
                        <h3>Приемы пищи</h3>
                        <div>
                            <Button onClick={() => setIsAnalyticsOpen(true)} style={{marginRight: '10px'}}>График</Button>
                            <Button onClick={openAddModal}>Добавить продукт</Button>
                        </div>
                    </ProductsHeader>
                    {productsForSelectedDate.length > 0 ? (
                        <ProductList>
                            {productsForSelectedDate.map((product) => (
                                <ProductItem key={product.id}>
                                    <ProductInfo>
                                        {product.name} ({product.weight} г) - <strong>{Math.round(product.calories)} ккал</strong>
                                    </ProductInfo>
                                    <ProductActions>
                                        <button onClick={() => openEditModal(product)}><FaEdit /></button>
                                        <button onClick={() => handleDeleteProduct(product.id)}><FaTrash /></button>
                                    </ProductActions>
                                </ProductItem>
                            ))}
                        </ProductList>
                    ) : (
                        <EmptyProductsText>За сегодня еще нет записей о приемах пищи.</EmptyProductsText>
                    )}
                </ProductsSection>
            </CenteredWrapper>

            <AddProductModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleAddOrUpdateProduct}
                productToEdit={editingProduct}
            />

            <AnalyticsModal
                isOpen={isAnalyticsOpen}
                onClose={() => setIsAnalyticsOpen(false)}
                foodLog={foodLog}
                dailyGoal={dailyGoal}
            />
        </DashboardContainer>
    );
};

// --- Вложенные компоненты модальных окон ---

const AddProductModal = ({ isOpen, onClose, onSubmit, productToEdit }) => {
    const [name, setName] = useState('');
    const [weight, setWeight] = useState('');
    const [proteins, setProteins] = useState('');
    const [fats, setFats] = useState('');
    const [carbs, setCarbs] = useState('');

    useEffect(() => {
        if (isOpen && productToEdit) {
            setName(productToEdit.name);
            setWeight(productToEdit.weight);
            const p100 = (productToEdit.proteins / productToEdit.weight) * 100;
            const f100 = (productToEdit.fats / productToEdit.weight) * 100;
            const c100 = (productToEdit.carbs / productToEdit.weight) * 100;
            setProteins(p100.toFixed(1));
            setFats(f100.toFixed(1));
            setCarbs(c100.toFixed(1));
        }
    }, [productToEdit, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const weightNum = parseFloat(weight);
        const p = parseFloat(proteins);
        const f = parseFloat(fats);
        const c = parseFloat(carbs);

        if (isNaN(weightNum) || isNaN(p) || isNaN(f) || isNaN(c) || weightNum <= 0) {
            alert("Пожалуйста, введите корректные числовые значения.");
            return;
        }

        const caloriesPer100g = (p * 4) + (c * 4) + (f * 9);
        const totalCalories = (caloriesPer100g / 100) * weightNum;
        const totalP = (p / 100) * weightNum;
        const totalF = (f / 100) * weightNum;
        const totalC = (c / 100) * weightNum;

        onSubmit({ name, weight: weightNum, calories: totalCalories, proteins: totalP, fats: totalF, carbs: totalC });
        handleClose();
    };

    const handleClose = () => {
        onClose();
        setName(''); setWeight(''); setProteins(''); setFats(''); setCarbs('');
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose}>
            <ModalTitle>{productToEdit ? 'Редактировать продукт' : 'Добавить продукт'}</ModalTitle>
            <ModalForm onSubmit={handleSubmit}>
                <ModalInput type="text" placeholder="Название продукта" value={name} onChange={e => setName(e.target.value)} required />
                <ModalInput type="number" placeholder="Вес (граммы)" value={weight} onChange={e => setWeight(e.target.value)} required />
                <p>БЖУ на 100 грамм продукта:</p>
                <ModalInput type="number" step="0.1" placeholder="Белки" value={proteins} onChange={e => setProteins(e.target.value)} required />
                <ModalInput type="number" step="0.1" placeholder="Жиры" value={fats} onChange={e => setFats(e.target.value)} required />
                <ModalInput type="number" step="0.1" placeholder="Углеводы" value={carbs} onChange={e => setCarbs(e.target.value)} required />
                <Button type="submit">{productToEdit ? 'Сохранить' : 'Добавить'}</Button>
            </ModalForm>
        </Modal>
    );
};

const AnalyticsModal = ({ isOpen, onClose, foodLog, dailyGoal }) => {
    const [startDate, setStartDate] = useState(new Date(new Date().setDate(new Date().getDate() - 6)));
    const [endDate, setEndDate] = useState(new Date());

    const chartData = useMemo(() => {
        const labels = [];
        const data = [];
        
        let currentDate = new Date(startDate);
        while (currentDate <= endDate) {
            const dateKey = currentDate.toISOString().split('T')[0];
            labels.push(currentDate.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }));
            
            const products = foodLog[dateKey] || [];
            const consumed = products.reduce((sum, p) => sum + p.calories, 0);
            const percentage = dailyGoal > 0 ? (consumed / dailyGoal) * 100 : 0;
            data.push(Math.round(percentage));
            
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        return {
            labels,
            datasets: [{
                label: '% от дневной нормы',
                data,
                borderColor: '#4CAF50',
                backgroundColor: 'rgba(76, 175, 80, 0.2)',
                fill: true,
                tension: 0.1
            }]
        };
    }, [startDate, endDate, foodLog, dailyGoal]);

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { position: 'top' },
            title: { display: true, text: 'Выполнение дневной нормы калорий' }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { callback: (value) => `${value}%` }
            }
        }
    };

    const DateRangePickerWrapper = styled.div` display: flex; gap: 1rem; align-items: center; margin-bottom: 2rem; `;

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <ModalTitle>Аналитика питания</ModalTitle>
            <DateRangePickerWrapper>
                <span>Период:</span>
                <DatePicker selected={startDate} onChange={date => setStartDate(date)} selectsStart startDate={startDate} endDate={endDate} locale="ru" dateFormat="dd.MM.yyyy" />
                <span>-</span>
                <DatePicker selected={endDate} onChange={date => setEndDate(date)} selectsEnd startDate={startDate} endDate={endDate} minDate={startDate} locale="ru" dateFormat="dd.MM.yyyy" />
            </DateRangePickerWrapper>
            <div style={{ height: '300px' }}>
                <Line options={chartOptions} data={chartData} />
            </div>
        </Modal>
    );
};

export default DashboardPage;
