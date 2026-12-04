import { useEffect } from 'react';

const JsonLd = ({ id, data }) => {
  useEffect(() => {
    if (!data) return undefined;
    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = id;
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    return () => {
      script.remove();
    };
  }, [id, data]);

  return null;
};

export default JsonLd;
