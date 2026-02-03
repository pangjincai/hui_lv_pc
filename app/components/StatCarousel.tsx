'use client';

import React from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

interface CarouselProps {
  slides: React.ReactNode[];
  delay?: number;
}

export function StatCarousel({ slides, delay = 3000 }: CarouselProps) {
  const [emblaRef] = useEmblaCarousel({ loop: true, axis: 'y' }, [
    Autoplay({ delay, stopOnInteraction: false, stopOnMouseEnter: true })
  ]);

  return (
    <div className="overflow-hidden h-full" ref={emblaRef}>
      <div className="flex flex-col h-full">
        {slides.map((slide, index) => (
          <div className="flex-[0_0_100%] min-h-0 flex items-center justify-center" key={index}>
            {slide}
          </div>
        ))}
      </div>
    </div>
  );
}
