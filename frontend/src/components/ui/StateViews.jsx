import React from 'react';

export const LoadingState = ({ label = 'Loading...' }) => (
  <p className="body-md empty-state" role="status">
    {label}
  </p>
);

export const ErrorState = ({ message = 'Something went wrong.', onRetry }) => (
  <div className="error-state" role="alert">
    <p className="body-md">{message}</p>
    {onRetry && (
      <button className="btn btn-tertiary" onClick={onRetry} style={{ marginTop: '0.75rem' }}>
        Try again
      </button>
    )}
  </div>
);

export const EmptyState = ({ message = 'Nothing here yet.' }) => (
  <p className="body-md empty-state">{message}</p>
);
