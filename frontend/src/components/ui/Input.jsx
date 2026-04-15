import React from 'react';
import './ui.css';
import { clsx } from 'clsx';

export const Input = ({ label, id, className, ...props }) => {
  return (
    <div className={clsx("input-wrapper", className)}>
      {label && (
        <label htmlFor={id} className="label-md input-label">
          {label}
        </label>
      )}
      <input id={id} className="ghost-input body-md" {...props} />
    </div>
  );
};
