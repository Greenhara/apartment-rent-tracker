import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isSage = theme === 'sage';
  const label = isSage ? 'Switch to modern theme' : 'Switch to sage theme';

  return (
    <button
      type="button"
      className="btn btn-small btn-ghost w-[84px] shrink-0 justify-center"
      onClick={toggleTheme}
      title={label}
      aria-label={label}
    >
      {isSage ? 'Modern' : 'Sage'}
    </button>
  );
}
