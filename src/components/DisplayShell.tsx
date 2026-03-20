import { PropsWithChildren } from 'react';
import './DisplayShell.css';

interface DisplayShellProps extends PropsWithChildren {
  title?: string;
}

const DisplayShell = ({ title, children }: DisplayShellProps) => {
  return (
    <div className="display-shell">
      {title ? <div className="display-shell__title">{title}</div> : null}
      <div className="display-shell__content">{children}</div>
    </div>
  );
};

export default DisplayShell;
