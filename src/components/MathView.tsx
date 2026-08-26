import React from 'react';
import katex from 'katex';

interface MathViewProps {
  math: string;
  inline?: boolean;
  className?: string;
}

export const MathView: React.FC<MathViewProps> = ({ math, inline = true, className = '' }) => {
  const html = React.useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: !inline,
        throwOnError: false,
      });
    } catch {
      return math;
    }
  }, [math, inline]);

  return (
    <span
      className={`inline-flex items-center font-serif text-inherit ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
