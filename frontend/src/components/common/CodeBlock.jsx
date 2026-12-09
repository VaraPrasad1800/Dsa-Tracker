import React, { useEffect, useRef } from 'react';
import { Copy, Check } from 'lucide-react';

export default function CodeBlock({ code = '', language = 'python', className = '' }) {
  const preRef = useRef(null);
  const [highlighted, setHighlighted] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const prismLanguageMap = {
    python: 'python',
    javascript: 'javascript',
    js: 'javascript',
    typescript: 'typescript',
    ts: 'typescript',
    java: 'java',
    cpp: 'cpp',
    'c++': 'cpp',
    c: 'c',
    go: 'go',
    rust: 'rust',
    sql: 'sql',
  };

  const prismLang = prismLanguageMap[language.toLowerCase()] || 'python';

  useEffect(() => {
    const pre = preRef.current;
    if (!pre) return;
    const codeElem = pre.querySelector('code');
    if (!codeElem) return;
    codeElem.className = `language-${prismLang}`;

    const loadPrism = async () => {
      try {
        await Promise.all([
          import('https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-core.min.js'),
          import('https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/plugins/line-numbers/prism-line-numbers.min.js'),
        ]);
        await import(`https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-${prismLang}.min.js`);
        if (window.Prism) {
          window.Prism.highlightElement(codeElem);
          setHighlighted(true);
        }
      } catch (e) {
        console.debug('Prism not available, using fallback:', e);
      }
    };

    loadPrism();
  }, [code, prismLang]);

  const escapedCode = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  return (
    <div
      className={`rounded-xl border overflow-hidden ${className}`}
      style={{
        backgroundColor: 'var(--code-bg)',
        borderColor: 'var(--border-default)',
        color: 'var(--code-text)',
      }}
    >
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{ backgroundColor: 'var(--code-surface)', borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <span className="text-[11px] uppercase tracking-widest font-mono text-[#A6A298]">
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono text-[#A6A298] hover:text-[#F4F2EC] transition-colors cursor-pointer"
          title="Copy code"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#22C55E]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre
        ref={preRef}
        className={`p-4 overflow-x-auto ${highlighted ? 'line-numbers' : ''}`}
        style={{ maxHeight: '520px' }}
      >
        <code
          className={`font-mono text-sm leading-relaxed text-[#F4F2EC] ${highlighted ? `language-${prismLang}` : ''}`}
          dangerouslySetInnerHTML={{ __html: escapedCode }}
        />
      </pre>
    </div>
  );
}
