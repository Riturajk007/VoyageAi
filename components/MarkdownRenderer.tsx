
import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const renderLine = (line: string, index: number) => {
    // Itinerary Day Cards (## Day X...)
    if (line.startsWith('## Day')) {
        return (
            <div key={index} className="mt-6 mb-3 p-4 bg-indigo-50 dark:bg-slate-700/50 rounded-xl border border-indigo-100 dark:border-slate-600 border-l-4 border-l-indigo-500">
                <h2 className="text-xl font-bold text-indigo-900 dark:text-indigo-100">{line.replace('## ', '')}</h2>
            </div>
        );
    }

    // Headers
    if (line.startsWith('### ')) {
      return <h3 key={index} className="text-lg font-bold mt-4 mb-2 text-indigo-700 dark:text-indigo-300 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
        {line.replace('### ', '')}
      </h3>;
    }
    if (line.startsWith('## ')) {
      return <h2 key={index} className="text-xl font-bold mt-6 mb-3 text-indigo-800 dark:text-indigo-200 border-b border-indigo-100 dark:border-indigo-900 pb-1">{line.replace('## ', '')}</h2>;
    }
    if (line.startsWith('# ')) {
      return <h1 key={index} className="text-2xl font-bold mt-6 mb-4 text-indigo-900 dark:text-indigo-100">{line.replace('# ', '')}</h1>;
    }

    // List items
    if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
      const text = line.trim().substring(2);
      return (
        <li key={index} className="ml-4 list-disc pl-1 mb-1 text-slate-700 dark:text-slate-300">
          <span dangerouslySetInnerHTML={{ __html: parseBold(text) }} />
        </li>
      );
    }

    // Numbered lists
    if (/^\d+\.\s/.test(line.trim())) {
       const text = line.trim().replace(/^\d+\.\s/, '');
       return (
        <li key={index} className="ml-4 list-decimal pl-1 mb-1 text-slate-700 dark:text-slate-300">
           <span dangerouslySetInnerHTML={{ __html: parseBold(text) }} />
        </li>
       );
    }

    // Empty lines
    if (line.trim() === '') {
      return <div key={index} className="h-2" />;
    }

    // Regular paragraphs
    return (
      <p key={index} className="mb-2 text-slate-700 dark:text-slate-300 leading-relaxed">
        <span dangerouslySetInnerHTML={{ __html: parseBold(line) }} />
      </p>
    );
  };

  const parseBold = (text: string) => {
    // Replace **text** with <strong>text</strong>
    return text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-slate-900 dark:text-slate-100">$1</strong>');
  };

  return (
    <div className="markdown-content">
      {content.split('\n').map((line, idx) => renderLine(line, idx))}
    </div>
  );
};

export default MarkdownRenderer;
