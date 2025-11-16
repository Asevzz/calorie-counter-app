// src/components/layout/VideoCards.js

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Button } from './common/Button'; // Убедитесь, что путь к кнопке правильный
import axios from 'axios';

// --- Стили остаются такими же, как у вас были ---
const Section = styled.section`
  padding: 4rem 2rem;
  text-align: center;
`;

const Title = styled.h2`
  font-size: 2.5rem;
  margin-bottom: 2rem;
`;

const VideoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const VideoCard = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const Thumbnail = styled.img`
  width: 100%;
  height: 180px;
  object-fit: cover;
`;

const CardContent = styled.div`
  padding: 1.5rem;
  text-align: left;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
`;

const VideoTitle = styled.h3`
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
`;

const VideoDescription = styled.p`
  font-size: 0.9rem;
  color: #666;
  flex-grow: 1;
  margin-bottom: 1rem;
`;


const VideoCards = () => { // Переименовал компонент в VideoCards
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        // Делаем запрос к нашему API
        const response = await axios.get('http://127.0.0.1:8000/api/videos/' );
        setVideos(response.data); // Сохраняем полученные данные
      } catch (error) {
        console.error("Ошибка при загрузке видео:", error);
      } finally {
        setLoading(false); // Убираем индикатор загрузки
      }
    };

    fetchVideos();
  }, []);

  // Пока данные грузятся, показываем заглушку
  if (loading) {
    return <Section><div>Загрузка видео...</div></Section>;
  }

  // Если видео с бэкенда не пришло, не рендерим секцию вообще
  if (videos.length === 0) {
    return null;
  }

  return (
    <Section>
      <Title>Полезные материалы</Title>
      <VideoGrid>
        {videos.map(video => (
          <VideoCard key={video.id}>
            {/* Используем данные, полученные с бэкенда */}
            <Thumbnail src={`http://127.0.0.1:8000${video.thumbnail}`} alt={video.title} />
            <CardContent>
              <VideoTitle>{video.title}</VideoTitle>
              <VideoDescription>{video.description}</VideoDescription>
              <Button as="a" href={video.youtube_url} target="_blank" rel="noopener noreferrer">
                Перейти к ролику
              </Button>
            </CardContent>
          </VideoCard>
        ))}
      </VideoGrid>
    </Section>
  );
};

export default VideoCards;
