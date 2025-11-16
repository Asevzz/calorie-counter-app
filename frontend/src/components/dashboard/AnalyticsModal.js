// src/components/dashboard/AnalyticsModal.js
import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import Modal from '../common/Modal';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import DatePicker, { registerLocale } from 'react-datepicker';
import ru from 'date-fns/locale/ru';

registerLocale('ru', ru);
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const ModalTitle = styled.h3` margin-top: 0; margin-bottom: 1.5rem; `;
const DateRangePickerWrapper = styled.div` display: flex; gap: 1rem; align-items: center; margin-bottom: 2rem; `;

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

export default AnalyticsModal;
