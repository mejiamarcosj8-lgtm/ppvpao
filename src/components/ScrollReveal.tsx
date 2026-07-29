import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

interface ScrollRevealContextType {
  isVisible: boolean;
  registerItem: () => number;
}

const ScrollRevealContext = createContext<ScrollRevealContextType | null>(null);

interface ScrollRevealGroupProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number; // in ms between item entrances
  threshold?: number;
  once?: boolean;
}

/**
 * A container that observes intersection of a group and triggers coordinated, 
 * staggered entrance animations for all nested ScrollReveal items.
 */
export const ScrollRevealGroup: React.FC<ScrollRevealGroupProps> = ({
  children,
  className = '',
  stagger = 70, // smooth high-performance stagger delay
  threshold = 0.05,
  once = true,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const itemCountRef = useRef(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once && containerRef.current) {
            observer.unobserve(containerRef.current);
          }
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -80px 0px', // slightly offset trigger to feel natural
      }
    );

    const currentRef = containerRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [threshold, once]);

  const registerItem = () => {
    const index = itemCountRef.current;
    itemCountRef.current += 1;
    return index;
  };

  // Reset the item counter on each render so index assignments remain stable
  itemCountRef.current = 0;

  return (
    <ScrollRevealContext.Provider value={{ isVisible, registerItem }}>
      <div ref={containerRef} className={className}>
        {children}
      </div>
    </ScrollRevealContext.Provider>
  );
};

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'fade' | 'slide-up' | 'blur-reveal' | 'scale-up' | 'fade-in-right' | 'fade-in-left';
  duration?: number; // duration in ms
  delay?: number; // base delay in ms
  threshold?: number;
  once?: boolean;
}

/**
 * Individual element reveal triggered via Intersection Observer.
 * If nested inside a ScrollRevealGroup, it participates in a staggered entrance timeline.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  variant = 'blur-reveal',
  duration = 800,
  delay = 0,
  threshold = 0.05,
  once = true,
}) => {
  const context = useContext(ScrollRevealContext);
  const [isElementVisible, setIsElementVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);
  const itemIndexRef = useRef<number | null>(null);

  // If we are part of a stagger group, register this item and obtain its index
  if (context && itemIndexRef.current === null) {
    itemIndexRef.current = context.registerItem();
  }

  useEffect(() => {
    // If not inside a group, observe independently
    if (!context) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsElementVisible(true);
            if (once && elementRef.current) {
              observer.unobserve(elementRef.current);
            }
          }
        },
        {
          threshold,
          rootMargin: '0px 0px -80px 0px',
        }
      );

      const currentElement = elementRef.current;
      if (currentElement) {
        observer.observe(currentElement);
      }

      return () => {
        if (currentElement) {
          observer.unobserve(currentElement);
        }
      };
    }
  }, [context, threshold, once]);

  const isVisible = context ? context.isVisible : isElementVisible;
  const groupDelay = context && itemIndexRef.current !== null ? itemIndexRef.current * 70 : 0;
  const totalDelay = delay + groupDelay;

  const getInitialStyles = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      transitionProperty: 'opacity, transform, filter',
      transitionDuration: `${duration}ms`,
      transitionDelay: `${totalDelay}ms`,
      transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)', // elegant Custom easeOut
      willChange: 'opacity, transform, filter', // GPU optimization hint
    };

    switch (variant) {
      case 'fade':
        return {
          ...base,
          opacity: isVisible ? 1 : 0,
        };
      case 'slide-up':
        return {
          ...base,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0) translateZ(0)' : 'translateY(24px) translateZ(0)',
        };
      case 'blur-reveal':
        return {
          ...base,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0) translateZ(0)' : 'translateY(20px) translateZ(0)',
          filter: isVisible ? 'blur(0px)' : 'blur(12px)',
        };
      case 'scale-up':
        return {
          ...base,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'scale(1) translateZ(0)' : 'scale(0.96) translateZ(0)',
          filter: isVisible ? 'blur(0px)' : 'blur(4px)',
        };
      case 'fade-in-right':
        return {
          ...base,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateX(0) translateZ(0)' : 'translateX(30px) translateZ(0)',
          filter: isVisible ? 'blur(0px)' : 'blur(8px)',
        };
      case 'fade-in-left':
        return {
          ...base,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateX(0) translateZ(0)' : 'translateX(-30px) translateZ(0)',
          filter: isVisible ? 'blur(0px)' : 'blur(8px)',
        };
      default:
        return base;
    }
  };

  return (
    <div
      ref={elementRef}
      style={getInitialStyles()}
      className={className}
    >
      {children}
    </div>
  );
};
