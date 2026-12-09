import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { notificationsApi } from '../../api/client';

export default function NotificationCenter({ onNavigateTab }) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const queryClient = useQueryClient();

  const [panelStyle, setPanelStyle] = useState({
    position: 'fixed',
    top: 0,
    left: 0,
    width: 384,
    maxHeight: 520,
    zIndex: 9999,
  });

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const PADDING = 16;
    const TARGET_WIDTH = 384;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const width = Math.min(TARGET_WIDTH, viewportWidth - PADDING * 2);

    let left = rect.left;
    if (left + width > viewportWidth - PADDING) {
      left = rect.right - width;
    }
    left = Math.max(PADDING, Math.min(left, viewportWidth - width - PADDING));

    let top = rect.bottom + 8;
    let maxHeight = Math.min(540, viewportHeight - top - PADDING);

    if (maxHeight < 220 && rect.top > viewportHeight - rect.bottom) {
      const spaceAbove = rect.top - PADDING - 8;
      maxHeight = Math.min(540, spaceAbove);
      top = rect.top - maxHeight - 8;
    }

    setPanelStyle({
      position: 'fixed',
      top: Math.round(top),
      left: Math.round(left),
      width: Math.round(width),
      maxHeight: Math.round(maxHeight),
      zIndex: 9999,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event) {
      if (
        buttonRef.current && !buttonRef.current.contains(event.target) &&
        panelRef.current && !panelRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handleClickOutside, true);
    document.addEventListener('touchstart', handleClickOutside, true);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('touchstart', handleClickOutside, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await notificationsApi.getNotifications();
      return res.data;
    },
    refetchInterval: 60000,
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.unread_count || 0;

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationsApi.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleNotificationClick = (notif) => {
    if (!notif.is_read) {
      markReadMutation.mutate(notif.id);
    }
    if (notif.action_url && onNavigateTab) {
      onNavigateTab(notif.action_url);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        title="Notifications"
        aria-label="Notifications"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="relative p-2 rounded-lg transition-colors flex items-center justify-center cursor-pointer"
        style={{
          color: isOpen ? 'var(--accent)' : 'var(--text-secondary)',
          backgroundColor: isOpen ? 'var(--accent-soft)' : 'transparent',
        }}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span
            className="absolute top-0.5 right-0.5 h-4 min-w-4 px-1 rounded-full text-[9px] font-mono font-bold flex items-center justify-center leading-none"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Notifications Panel"
            style={{
              position: panelStyle.position,
              top: `${panelStyle.top}px`,
              left: `${panelStyle.left}px`,
              width: `${panelStyle.width}px`,
              maxHeight: `${panelStyle.maxHeight}px`,
              zIndex: panelStyle.zIndex,
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-default)',
              boxShadow: 'var(--shadow-lg)',
              color: 'var(--text-primary)',
            }}
            className="flex flex-col rounded-xl overflow-hidden"
          >
            <div
              className="p-3.5 sm:p-4 border-b flex items-center justify-between shrink-0"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
            >
              <div className="flex items-center gap-2">
                <span className="font-display font-semibold text-sm">Notifications</span>
                {unreadCount > 0 && (
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold border"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      borderColor: 'var(--accent-border)',
                    }}
                  >
                    {unreadCount} new
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={() => markAllReadMutation.mutate()}
                  className="text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                  style={{ color: 'var(--accent)' }}
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {notifications.length === 0 ? (
                <div className="py-10 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  No notifications right now
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                    className="p-3.5 text-left cursor-pointer transition-colors flex items-start gap-3"
                    style={{
                      backgroundColor: !n.is_read ? 'var(--accent-soft)' : 'transparent',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div
                      className="h-2 w-2 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: !n.is_read ? 'var(--accent)' : 'transparent' }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                        {n.title}
                      </div>
                      {n.body && (
                        <div className="text-[11px] mt-0.5 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                          {n.body}
                        </div>
                      )}
                      <div className="text-[10px] mt-1 font-mono" style={{ color: 'var(--text-muted)' }}>
                        {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    {n.action_url && (
                      <ExternalLink className="h-3.5 w-3.5 mt-1 shrink-0" style={{ color: 'var(--text-muted)' }} />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
