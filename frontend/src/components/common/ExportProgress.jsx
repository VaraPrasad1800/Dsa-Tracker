import React, { useState } from 'react';
import { Download, ChevronDown, FileJson, FileSpreadsheet, FileText } from 'lucide-react';
import { exportApi } from '../../api/client';
import { toast } from './Toast';

export default function ExportProgress({ className = '', sidebarMode = false, collapsed = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async (format) => {
    setIsExporting(true);
    try {
      const response = await exportApi.getExportProgress(format);
      const blob = new Blob([response.data]);
      const url = URL.createObjectURL(blob);
      const ext = { json: 'json', csv: 'csv', markdown: 'md' }[format] || 'txt';
      const a = document.createElement('a');
      a.href = url;
      a.download = `dsa_tracker_export_${new Date().toISOString().split('T')[0]}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`Exported progress as ${format.toUpperCase()}`);
    } catch (err) {
      console.error('Export failed:', err);
      toast.error('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
      setIsOpen(false);
    }
  };

  const menuItems = (
    <>
      <button
        onClick={() => handleExport('json')}
        className="w-full text-left px-3.5 py-2 text-xs transition-colors flex items-center gap-2 cursor-pointer hover:bg-[var(--bg-subtle)]"
        style={{ color: 'var(--text-primary)' }}
      >
        <FileJson className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} /> JSON Format
      </button>
      <button
        onClick={() => handleExport('csv')}
        className="w-full text-left px-3.5 py-2 text-xs transition-colors flex items-center gap-2 cursor-pointer hover:bg-[var(--bg-subtle)]"
        style={{ color: 'var(--text-primary)' }}
      >
        <FileSpreadsheet className="h-3.5 w-3.5" style={{ color: 'var(--success)' }} /> CSV Spreadsheet
      </button>
      <button
        onClick={() => handleExport('markdown')}
        className="w-full text-left px-3.5 py-2 text-xs transition-colors flex items-center gap-2 cursor-pointer hover:bg-[var(--bg-subtle)]"
        style={{ color: 'var(--text-primary)' }}
      >
        <FileText className="h-3.5 w-3.5" style={{ color: 'var(--warning)' }} /> Markdown Notes
      </button>
    </>
  );

  if (sidebarMode) {
    return (
      <div className="relative w-full">
        <button
          onClick={() => setIsOpen(!isOpen)}
          disabled={isExporting}
          title={collapsed ? 'Export progress data' : undefined}
          className={`w-full flex items-center gap-3 cursor-pointer ${collapsed ? 'justify-center' : ''}`}
        >
          <Download className="h-4 w-4 shrink-0" style={{ width: 16, height: 16, color: 'var(--text-secondary)' }} />
          {!collapsed && (
            <span className="text-[13px] whitespace-nowrap flex-1 text-left">
              {isExporting ? 'Exporting...' : 'Export Data'}
            </span>
          )}
          {!collapsed && <ChevronDown className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />}
        </button>

        {isOpen && (
          <div
            className="absolute left-full bottom-0 ml-2 w-48 ds-modal rounded-xl py-1.5 z-50"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
          >
            {menuItems}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isExporting}
        className="btn-secondary text-xs px-3 py-1.5"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{isExporting ? 'Exporting...' : 'Export'}</span>
        <ChevronDown className="h-3.5 w-3.5" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 ds-modal rounded-xl py-1.5 z-50">
          {menuItems}
        </div>
      )}
    </div>
  );
}
