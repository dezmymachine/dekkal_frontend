import { useState, useEffect } from 'react';

interface AnimatedHeadingProps {
  text: string;
  delay?: number;
  duration?: number;
  charDelay?: number;
  className?: string;
}

export default function AnimatedHeading({
  text,
  delay = 200,
  duration = 500,
  charDelay = 30,
  className = '',
}: AnimatedHeadingProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const lines = text.split('\n');

  return (
    <div className={className}>
      {lines.map((line, lineIndex) => {
        const chars = line.split('');
        const lineLength = chars.length;
        return (
          <div key={lineIndex} style={{ display: 'block', whiteSpace: 'pre-wrap' }}>
            {chars.map((char, charIndex) => {
              const totalDelay =
                lineIndex * lineLength * charDelay + charIndex * charDelay;
              const isSpace = char === ' ';
              return (
                <span
                  key={charIndex}
                  style={{
                    display: 'inline-block',
                    opacity: visible ? 1 : 0,
                    transform: visible ? 'translateX(0)' : 'translateX(-18px)',
                    transition: `opacity ${duration}ms ease-out, transform ${duration}ms ease-out`,
                    transitionDelay: visible ? `${totalDelay}ms` : '0ms',
                    whiteSpace: isSpace ? 'pre' : 'normal',
                  }}
                >
                  {isSpace ? '\u00A0' : char}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}