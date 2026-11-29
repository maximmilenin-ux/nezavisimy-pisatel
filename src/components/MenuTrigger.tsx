interface MenuTriggerProps {
  onToggle: () => void;
  isVisible: boolean;
  isOpen: boolean;
}

export function MenuTrigger({ onToggle, isVisible, isOpen }: MenuTriggerProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      data-menu-trigger
      aria-controls="left-menu-panel"
      aria-expanded={isOpen}
      className={`fixed left-6 top-6 z-50 flex select-none items-center gap-2 font-serif leading-none transition-opacity duration-300 hover:opacity-100 ${
        isVisible ? 'opacity-75' : 'opacity-30'
      }`}
      aria-label="Меню"
    >
      <span className="text-2xl">—</span>
      {isVisible && <span className="text-sm">Меню</span>}
    </button>
  );
}