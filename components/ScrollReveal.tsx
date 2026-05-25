
import React, { useState, useEffect, useRef } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  id?: string;
  animation?: 'slide-up' | 'fade-in';
  delay?: number;
  className?: string;
}

const ScrollReveal: React.FC<ScrollRevealProps> = ({ 
  children, 
  id,
  animation = 'slide-up', 
  delay = 0,
  className = "" 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.05, // Trigger earlier for better UX
      rootMargin: '0px 0px -20px 0px'
    });

    const currentRef = domRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);

  const getInitialStyles = () => {
    if (animation === 'slide-up') return 'opacity-0 translate-y-8';
    return 'opacity-0';
  };

  const getVisibleStyles = () => {
    if (animation === 'slide-up') return 'opacity-100 translate-y-0';
    return 'opacity-100';
  };

  return (
    <div
      id={id}
      ref={domRef}
      className={`transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${className} ${
        isVisible ? getVisibleStyles() : getInitialStyles()
      }`}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
};

export default ScrollReveal;
