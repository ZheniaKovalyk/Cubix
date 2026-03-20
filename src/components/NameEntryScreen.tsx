import { FormEvent, useState } from 'react';
import DisplayShell from './DisplayShell';
import PixelButton from './PixelButton';

interface NameEntryScreenProps {
  defaultName: string;
  onBack: () => void;
  onConfirm: (name: string) => void;
}

const NameEntryScreen = ({ defaultName, onBack, onConfirm }: NameEntryScreenProps) => {
  const [name, setName] = useState(defaultName);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onConfirm(trimmed.slice(0, 14));
  };

  return (
    <DisplayShell title="PLAYER NAME">
      <form className="name-entry" onSubmit={handleSubmit}>
        <p>Enter your name to boot the handheld.</p>
        <input
          className="name-entry__input"
          value={name}
          maxLength={14}
          onChange={(event) => setName(event.target.value.replace(/[^a-zA-Z0-9 _-]/g, ''))}
          placeholder="Player 1"
          autoFocus
        />
        <div className="name-entry__actions">
          <PixelButton label="Back" onClick={onBack} />
          <PixelButton label="Start" onClick={() => name.trim() && onConfirm(name.trim().slice(0, 14))} />
        </div>
      </form>
    </DisplayShell>
  );
};

export default NameEntryScreen;
