import { useEffect } from 'react';

const JsonLd = ({ id, data }) => {
  useEffect(() => {
    if (!data) return undefined;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = id;
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [id, data]);

  return null;
};

export default JsonLd;
