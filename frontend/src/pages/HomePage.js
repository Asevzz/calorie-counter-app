// src/pages/HomePage.js
import React from 'react';
import HeroSection from '../components/HeroSection';
import VideoSection from '../components/VideoCards';
import CarouselSection from '../components/CarouselSection'; // Также убираем /layout

const HomePage = () => {
  return (
    <>
      <HeroSection />
      
      {/* 2. Добавляем первую карусель */}
      <CarouselSection /> 

      <VideoSection />

      {/* 3. Добавляем вторую карусель */}
      <CarouselSection /> 
    </>
  );
};

export default HomePage;
