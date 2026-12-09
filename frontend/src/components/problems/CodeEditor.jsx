import React, { useRef, useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';

/**
 * Developer-grade Code Editor Component
 * Preserves line numbers, Tab/Shift+Tab indentation, copy, download, and language selection.
 */
export default function CodeEditor({
  value = '',
  onChange,
  language = 'python',
  onLanguageChange,
  placeholder = '# Write your solution here...',
  readOnly = false,
  className = '',
}) {
  const textareaRef = useRef(null);
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [copied, setCopied] = useState(false);

  const languageOptions = [
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
    { value: 'c', label: 'C' },
    { value: 'go', label: 'Go' },
    { value: 'javascript', label: 'JavaScript' },
  ];

  // Handle Tab / Shift+Tab indentation
  const handleKeyDown = (e) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const tabSize = 2;
      const spaces = ' '.repeat(tabSize);

      if (start === end) {
        const newValue = value.slice(0, start) + spaces + value.slice(end);
        onChange(newValue);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + tabSize;
        }, 0);
      } else {
        const before = value.slice(0, start);
        const selected = value.slice(start, end);
        const after = value.slice(end);

        const lines = selected.split('\n');
        const indentedLines = lines.map((line) => spaces + line);
        const newValue = before + indentedLines.join('\n') + after;

        onChange(newValue);
        setTimeout(() => {
          textarea.selectionStart = start;
          textarea.selectionEnd = start + indentedLines.join('\n').length;
        }, 0);
      }
    }

    if (e.key === 'Tab' && e.shiftKey) {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const before = value.slice(0, start);
      const selected = value.slice(start, end);
      const after = value.slice(end);

      const lines = selected.split('\n');
      const outdentedLines = lines.map((line) => {
        if (line.startsWith('  ')) return line.slice(2);
        if (line.startsWith('\t')) return line.slice(1);
        return line;
      });

      const newValue = before + outdentedLines.join('\n') + after;
      onChange(newValue);
      setTimeout(() => {
        textarea.selectionStart = start;
        textarea.selectionEnd = start + outdentedLines.join('\n').length;
      }, 0);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownload = () => {
    const ext = { python: 'py', javascript: 'js', java: 'java', cpp: 'cpp', c: 'c', go: 'go' }[language] || 'txt';
    const blob = new Blob([value], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solution.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const lines = value.split('\n');
  const lineCount = lines.length || 1;

  return (
    <div
      className={`relative rounded-xl border border-[var(--border-default)] overflow-hidden shadow-sm ${className}`}
      style={{ backgroundColor: 'var(--code-bg)', color: 'var(--code-text)' }}
    >
      {/* Toolbar */}
      <div
        className="flex items-center justify-between px-3 py-2 border-b border-white/10"
        style={{ backgroundColor: 'var(--code-surface)' }}
      >
        <div className="flex items-center gap-3">
          <select
            value={language}
            onChange={(e) => onLanguageChange?.(e.target.value)}
            className="text-xs font-mono px-2.5 py-1 bg-black/30 border border-white/15 rounded-md text-[#F4F2EC] focus:outline-none focus:border-[var(--accent)]"
            disabled={!onLanguageChange}
          >
            {languageOptions.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#1B1B18] text-[#F4F2EC]">
                {opt.label}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-1.5 text-xs font-mono text-[#A6A298] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showLineNumbers}
              onChange={(e) => setShowLineNumbers(e.target.checked)}
              className="rounded border-white/20 accent-[var(--accent)]"
            />
            <span>Line numbers</span>
          </label>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded-md text-[#A6A298] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Copy code"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="p-1.5 rounded-md text-[#A6A298] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Download as file"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex overflow-hidden">
        {showLineNumbers && (
          <div
            className="border-r border-white/10 px-3 py-2.5 select-none overflow-hidden text-right"
            style={{ backgroundColor: 'var(--code-surface)' }}
          >
            <div className="font-mono text-xs text-[#736F66] leading-6 min-h-[200px] tabular-nums">
              {Array.from({ length: lineCount }, (_, i) => i + 1).map((num) => (
                <div key={num} className="h-6">
                  {num}
                </div>
              ))}
            </div>
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          readOnly={readOnly}
          spellCheck={false}
          className={`flex-1 bg-transparent border-none outline-none resize-none font-mono text-xs sm:text-sm text-[#8CE0B0] placeholder-[#736F66] leading-6 px-3 py-2.5 min-h-[200px] w-full ${
            readOnly ? 'opacity-70 cursor-not-allowed' : ''
          }`}
          style={{
            lineHeight: '1.5rem',
            tabSize: 2,
          }}
        />
      </div>

      {/* Status Bar */}
      <div
        className="flex items-center justify-between px-3 py-1.5 border-t border-white/10 text-[11px] font-mono text-[#736F66] tabular-nums"
        style={{ backgroundColor: 'var(--code-surface)' }}
      >
        <span>
          {lineCount} lines • {value.length} chars
        </span>
        <span className="uppercase">{language}</span>
        <span>LF</span>
      </div>
    </div>
  );
}
