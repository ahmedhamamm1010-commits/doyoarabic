import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Trash2, Volume2, X } from 'lucide-react';
import { hubApi, type InAppNotification } from '@/src/lib/api/hub';

export const NotificationBell: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<InAppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await hubApi.getNotifications();
      setItems(res.notifications);
      setUnread(res.unreadCount);
    } catch {
      // silent polling failure
    }
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 30_000);
    return () => clearInterval(id);
  }, [load]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (open && panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const handleEnableBrowserPush = async () => {
    if (!('Notification' in window)) {
      onToast('متصفحك لا يدعم إشعارات سطح المكتب الفورية.', 'info');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      onToast('تم تفعيل إشعارات المتصفح الفورية بنجاح!', 'success');
      try {
        new Notification('دو-عربي', { body: 'ستصلك الآن إشعارات المسابقات والغرف والتذكير اليومي.' });
      } catch {
        // ignore sandboxed notification errors
      }
    } else {
      onToast('لم يتم السماح بالإشعارات من المتصفح.', 'info');
    }
  };

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) void load();
        }}
        aria-label="الإشعارات"
        className="btn-3d relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#26343B] dark:bg-[#1A2B32] dark:text-white"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF4B4B] px-1 text-[10px] font-black text-white shadow">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed left-3 right-3 top-16 z-50 mx-auto max-w-sm rounded-3xl border-2 border-[#E5E5E5] bg-white p-4 shadow-2xl sm:absolute sm:left-0 sm:right-auto sm:top-12 sm:w-[340px] dark:border-[#37464F] dark:bg-[#1A2B32]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-black text-[#3C3C3C] dark:text-white">الإشعارات ({unread})</h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                title="تفعيل إشعارات المتصفح"
                onClick={() => void handleEnableBrowserPush()}
                className="rounded-lg bg-[#DDF4FF] p-1.5 text-[#1899D6] hover:bg-[#1CB0F6] hover:text-white dark:bg-[#1C3A4A] dark:text-[#9CE0FF]"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="تحديد الكل كمقروء"
                onClick={async () => {
                  await hubApi.markAllRead();
                  setItems((prev) => prev.map((x) => ({ ...x, read: true })));
                  setUnread(0);
                }}
                className="rounded-lg bg-[#E8F9DA] p-1.5 text-[#3B8700] hover:bg-[#58CC02] hover:text-white dark:bg-[#193514] dark:text-[#C4FF94]"
              >
                <CheckCheck className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-[#777777] hover:bg-[#F7F7F7] dark:text-[#EEF4F8] dark:hover:bg-[#223841]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-80 space-y-2 overflow-y-auto pl-1">
            {items.length === 0 ? (
              <p className="py-8 text-center text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                لا توجد إشعارات جديدة حاليًا.
              </p>
            ) : (
              items.map((n) => (
                <div
                  key={n.id}
                  onClick={async () => {
                    if (!n.read) {
                      await hubApi.markRead(n.id);
                      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                      setUnread((u) => Math.max(0, u - 1));
                    }
                    if (n.link) {
                      setOpen(false);
                      navigate(n.link);
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border-2 p-3 transition-colors ${
                    n.read
                      ? 'border-[#E5E5E5] bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#131F24]'
                      : 'border-[#1CB0F6] bg-[#DDF4FF]/60 dark:border-[#1CB0F6] dark:bg-[#1C3A4A]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-black text-[#3C3C3C] dark:text-white">{n.titleAr}</p>
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await hubApi.deleteNotification(n.id);
                        setItems((prev) => prev.filter((x) => x.id !== n.id));
                        if (!n.read) setUnread((u) => Math.max(0, u - 1));
                      }}
                      className="text-[#AFAFAF] hover:text-[#FF4B4B] dark:text-[#D5E3EB]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">{n.bodyAr}</p>
                  <p className="mt-1 text-[10px] font-bold text-[#AFAFAF] dark:text-[#C4D6DF]">
                    {new Date(n.sentAt).toLocaleString('ar-EG')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
