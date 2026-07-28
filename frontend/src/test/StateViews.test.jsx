import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StateViews';

describe('StateViews', () => {
  it('renders a loading label', () => {
    render(<LoadingState label="Fetching verses..." />);
    expect(screen.getByText('Fetching verses...')).toBeInTheDocument();
  });

  it('renders an error message and calls onRetry', () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Boom" onRetry={onRetry} />);
    expect(screen.getByText('Boom')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Try again'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders an empty state message', () => {
    render(<EmptyState message="Nothing saved yet" />);
    expect(screen.getByText('Nothing saved yet')).toBeInTheDocument();
  });
});
