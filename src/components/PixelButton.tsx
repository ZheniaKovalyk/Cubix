import './PixelButton.css';

interface PixelButtonProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

const PixelButton = ({ label, active = false, onClick, disabled = false }: PixelButtonProps) => {
  return (
    <button
      type="button"
      className={`pixel-button ${active ? 'active' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      <span>{label}</span>
    </button>
  );
};

export default PixelButton;
