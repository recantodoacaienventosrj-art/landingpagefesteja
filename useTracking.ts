import { useEffect, useRef } from 'react';
import { trackScrollDepth, trackTimeOnSite, trackPageView } from '@/lib/tracking';

// Hook para tracking de scroll depth
export function useScrollTracking() {
  const scrollMilestones = useRef<Set<number>>(new Set());
  
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = Math.round((scrollTop / docHeight) * 100);
      
      // Track em marcos de 25%
      const milestones = [25, 50, 75, 100];
      milestones.forEach(milestone => {
        if (scrollPercent >= milestone && !scrollMilestones.current.has(milestone)) {
          scrollMilestones.current.add(milestone);
          trackScrollDepth(milestone);
        }
      });
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
}

// Hook para tracking de tempo no site
export function useTimeTracking() {
  const startTime = useRef<number>(Date.now());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  useEffect(() => {
    // Track a cada 30 segundos
    intervalRef.current = setInterval(() => {
      const seconds = Math.round((Date.now() - startTime.current) / 1000);
      trackTimeOnSite(seconds);
    }, 30000);
    
    // Track ao sair da página
    const handleBeforeUnload = () => {
      const seconds = Math.round((Date.now() - startTime.current) / 1000);
      trackTimeOnSite(seconds);
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);
}

// Hook combinado para página
export function usePageTracking(pageName: string, pageCategory: string) {
  useScrollTracking();
  useTimeTracking();
  
  useEffect(() => {
    trackPageView(pageName, pageCategory);
  }, [pageName, pageCategory]);
}
