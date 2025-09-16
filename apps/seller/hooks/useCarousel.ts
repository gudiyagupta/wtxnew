import { useState, useCallback, useEffect } from 'react';

interface UseCarouselProps {
  totalItems: number;
  itemsPerSlide: number;
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

export function useCarousel({
  totalItems,
  itemsPerSlide,
  autoPlay = false,
  autoPlayInterval = 5000,
}: UseCarouselProps) {
  const totalSlides = Math.ceil(totalItems / itemsPerSlide);
  const [currentSlide, setCurrentSlide] = useState(0);

  const goToSlide = useCallback((slide: number) => {
    setCurrentSlide(slide);
  }, []);

  const goToNext = useCallback(() => {
    setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  }, [totalSlides]);

  const goToPrevious = useCallback(() => {
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  }, [totalSlides]);

  useEffect(() => {
    if (!autoPlay) return;

    const interval = setInterval(goToNext, autoPlayInterval);
    return () => clearInterval(interval);
  }, [autoPlay, autoPlayInterval, goToNext]);

  return {
    currentSlide,
    totalSlides,
    goToSlide,
    goToNext,
    goToPrevious,
  };
}
