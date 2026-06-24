import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isSage = theme === 'sage';

  return (
    <button
      type="button"
      className="btn btn-small btn-secondary"
      onClick={toggleTheme}
      title={isSage ? 'Switch to modern theme' : 'Switch to sage theme'}
      aria-label={isSage ? 'Switch to modern theme' : 'Switch to sage theme'}
    >
      {isSage ? 'Modern' : 'Sage'}
    </button>
  );
}
