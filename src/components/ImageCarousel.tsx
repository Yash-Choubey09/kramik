import React from 'react';
import { useState } from 'react';

interface ImageCarouselProps {
    images: string[]; // array of image URLs
}

export const ImageCarousel: React.FC<ImageCarouselProps> = ({ images }) => {
    const [activeIndex, setActiveIndex] = useState(0);

    return (
        <div className="relative w-full max-w-2xl h-56 sm:h-72 overflow-hidden rounded-2xl bg-sky-50 border border-sky-100">
            <img
                src={images[activeIndex]}
                alt="Personalized session activity visual"
                className="w-full h-full object-contain p-2 transition-opacity duration-300"
            />
            {images.length > 1 && (
                <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
                    {images.map((src, index) => (
                        <button
                            key={src}
                            type="button"
                            aria-label={`Show session visual ${index + 1}`}
                            onClick={() => setActiveIndex(index)}
                            className={`h-2 rounded-full transition-all ${activeIndex === index ? 'w-7 bg-[var(--color-primary)]' : 'w-2 bg-white/80'}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
