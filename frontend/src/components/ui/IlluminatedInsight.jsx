import React from 'react';
import './ui.css';
import { clsx } from 'clsx';

export const IlluminatedInsight = ({ quote, author, className }) => {
  return (
    <div className={clsx('illuminated-insight', className)}>
      <div className="quote-mark display-lg">“</div>
      <div className="insight-content">
        <p className="body-lg">{quote}</p>
        {author && <p className="title-sm insight-author">— {author}</p>}
      </div>
    </div>
  );
};
