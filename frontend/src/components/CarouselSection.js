// src/components/layout/CarouselSection.js

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Splide, SplideSlide } from '@splidejs/react-splide';
import '@splidejs/react-splide/css';
import axios from 'axios';

const CarouselWrapper = styled.div`
  padding: 2rem 0;
  background-color: #f8f9fa;
`;

const SlideImage = styled.img`
  width: 100%;
  height: 300px; // Задаем фиксированную высоту для единообразия
  object-fit: cover; // Масштабирует изображение, чтобы оно заполнило контейнер
  border-radius: 8px;
`;

const CarouselSection = ( ) => {
  const [banners, setBanners] = useState([]); // Состояние для хранения баннеров
  const [loading, setLoading] = useState(true); // Состояние для отслеживания загрузки

  useEffect(() => {
    // Функция для загрузки данных
    const fetchBanners = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:8000/api/banners/' );
        setBanners(response.data); // Сохраняем полученные данные в состояние
      } catch (error) {
        console.error("Ошибка при загрузке баннеров:", error);
        // В случае ошибки можно оставить пустой массив или показать сообщение
      } finally {
        setLoading(false); // В любом случае убираем индикатор загрузки
      }
    };

    fetchBanners(); // Вызываем функцию при первом рендере компонента
  }, []); // Пустой массив зависимостей означает, что эффект выполнится один раз

  // Если данные еще загружаются, можно показать заглушку
  if (loading) {
    return <CarouselWrapper><div>Загрузка баннеров...</div></CarouselWrapper>;
  }

  // Если баннеров нет, можно ничего не показывать
  if (banners.length === 0) {
    return null;
  }

  return (
    <CarouselWrapper>
      <Splide options={{
        type: 'loop',
        perPage: 3, // Показывать по 3 баннера
        gap: '1rem',
        autoplay: true,
        pauseOnHover: true,
        resetProgress: false,
        arrows: true,
        breakpoints: {
            768: { perPage: 1 }, // На маленьких экранах показывать по одному
            1024: { perPage: 2 },
        }
      }}>
        {banners.map(banner => (
          <SplideSlide key={banner.id}>
            <a href={banner.link || '#'} target="_blank" rel="noopener noreferrer">
              {/* Важно: URL изображения теперь приходит с бэкенда */}
              <SlideImage src={`http://127.0.0.1:8000${banner.image}`} alt={banner.title} />
            </a>
          </SplideSlide>
         ))}
      </Splide>
    </CarouselWrapper>
  );
};

export default CarouselSection;
