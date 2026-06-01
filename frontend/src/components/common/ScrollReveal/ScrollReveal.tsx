import React, { useEffect, useRef, useState } from 'react';
import './ScrollReveal.scss';

interface ScrollRevealProps {
  children: React.ReactNode;
  threshold?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  delay?: number;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({ 
  children, 
  threshold = 0.1,
  direction = 'up',
  delay = 0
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
    }, { threshold });
    
    const currentRef = domRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }
    
    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [threshold]);

  const classes = `scroll-reveal scroll-reveal--${direction} ${isVisible ? 'scroll-reveal--visible' : ''}`;
  const style = delay ? { transitionDelay: `${delay}ms` } : undefined;

  return (
    <div className={classes} ref={domRef} style={style}>
      {children}
    </div>
  );
};
