import { useRef, useEffect } from 'react';

export const useOutsideClick = (callback: (arg?: any) => void) => {
  const ref = useRef();

  useEffect(() => {
    const handleClick = (event: Event) => {
      //@ts-ignore
      if (ref.current && !ref.current.contains(event.target)) {
        callback();
      }
    };

    document.addEventListener('click', handleClick, true);

    return () => {
      document.removeEventListener('click', handleClick, true);
    };
  }, [ref]);

  return ref;
};
