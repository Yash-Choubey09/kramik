import React from 'react';
import { motion } from 'framer-motion';

interface ImageCarouselProps {
    images: string[]; // array of image URLs
}

export const ImageCarousel: React.FC<ImageCarouselProps> = ({ images }) => {
    return (
        <div className="relative w-full overflow-hidden rounded-lg">
            <motion.div
                className="flex"
                animate={{ x: [0, -100 * (images.length - 1) + '%'] }}
                transition={{ repeat: Infinity, duration: images.length * 5, ease: 'linear' }}
                style={{ width: `${images.length * 100}%` }}
            >
                {images.map((src, idx) => (
                    <img
                        key={idx}
                        src={src}
                        alt={`Session visual ${idx + 1}`}
                        className="w-full object-cover flex-shrink-0 transition-transform duration-300 hover:scale-105"
                    />
                ))}
            </motion.div>
        </div>
    );
};
