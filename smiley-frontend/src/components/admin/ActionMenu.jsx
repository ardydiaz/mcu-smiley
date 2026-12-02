import { MoreVertical } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const MENU_WIDTH = 216;

export default function ActionMenu({ items, label = 'Actions' }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setPosition({
      top: rect.bottom + window.scrollY + 8,
      left: Math.min(
        rect.right + window.scrollX - MENU_WIDTH,
        window.scrollX + window.innerWidth - MENU_WIDTH - 8,
      ),
    });
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    function handlePointerDown(event) {
      if (buttonRef.current?.contains(event.target)) return;
      if (menuRef.current?.contains(event.target)) return;
      setOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    function handleDismiss() {
      setOpen(false);
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleDismiss, true);
    window.addEventListener('resize', handleDismiss);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleDismiss, true);
      window.removeEventListener('resize', handleDismiss);
    };
  }, [open]);

  const visibleItems = items.filter(Boolean);
  if (!visibleItems.length) return null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--mcu-purple-panther)] transition-colors hover:bg-[var(--mcu-purple)]/10 aria-expanded:bg-[var(--mcu-purple)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mcu-purple)]/30"
        aria-label={label}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen(current => !current)}
      >
        <MoreVertical size={18} aria-hidden="true" />
      </button>
      {open ? createPortal(
        <div
          ref={menuRef}
          role="menu"
          style={{ position: 'absolute', top: position.top, left: position.left, width: MENU_WIDTH }}
          className="action-menu-panel z-50 origin-top-right overflow-hidden rounded-2xl border border-black/5 bg-white/95 p-1.5 shadow-[0_20px_45px_rgba(23,32,42,0.18)] backdrop-blur-sm"
        >
          {visibleItems.map(item => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors hover:bg-[var(--mcu-purple)]/8 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => {
                setOpen(false);
                item.onClick();
              }}
            >
              <span
                className={
                  'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full '
                  + (item.danger ? 'bg-red-50 text-red-600' : 'bg-[var(--mcu-purple)]/8 text-[var(--mcu-purple-panther)]')
                }
              >
                <item.icon size={15} aria-hidden="true" />
              </span>
              <span className={item.danger ? 'text-red-700' : 'text-[#21112c]'}>{item.label}</span>
            </button>
          ))}
        </div>,
        document.body,
      ) : null}
    </>
  );
}
