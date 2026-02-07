import React from 'react';
import ReactMarkdown from 'react-markdown';

export default function ChapterContent({ content, preferences = {} }) {
  const { fontSize = 'medium', theme = 'light', lineHeight = 'normal' } = preferences;

  const fontSizeClass = {
    small: 'text-base',
    medium: 'text-lg',
    large: 'text-xl',
    xlarge: 'text-2xl'
  }[fontSize];

  const lineHeightClass = {
    tight: 'leading-relaxed',
    normal: 'leading-loose',
    wide: 'leading-[2]'
  }[lineHeight];

  const themeClass = {
    light: 'bg-white text-stone-800',
    sepia: 'bg-amber-50 text-amber-900',
    dark: 'bg-stone-900 text-stone-100'
  }[theme];

  return (
    <div className={`min-h-screen ${themeClass}`}>
      <article className={`max-w-3xl mx-auto px-6 py-12 ${fontSizeClass} ${lineHeightClass}`}>
        <ReactMarkdown
          components={{
            p: ({ children }) => (
              <p className="mb-6 text-justify">{children}</p>
            ),
            h1: ({ children }) => (
              <h1 className="text-3xl font-serif font-bold mb-8 mt-12 first:mt-0">{children}</h1>
            ),
            h2: ({ children }) => (
              <h2 className="text-2xl font-serif font-semibold mb-6 mt-10">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-xl font-serif font-medium mb-4 mt-8">{children}</h3>
            ),
            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-stone-300 pl-6 my-8 italic text-stone-600">
                {children}
              </blockquote>
            ),
            ul: ({ children }) => (
              <ul className="list-disc list-inside mb-6 space-y-2">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="list-decimal list-inside mb-6 space-y-2">{children}</ol>
            ),
            hr: () => (
              <hr className="my-12 border-stone-200" />
            ),
            em: ({ children }) => (
              <em className="italic">{children}</em>
            ),
            strong: ({ children }) => (
              <strong className="font-semibold">{children}</strong>
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </article>
    </div>
  );
}