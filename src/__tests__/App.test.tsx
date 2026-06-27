import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App', () => {
  it('renders the project name', () => {
    render(<App />);
    expect(screen.getByText(/noesismirror/i)).toBeInTheDocument();
  });
});
