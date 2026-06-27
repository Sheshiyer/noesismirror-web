import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import '../index.css';

function TailwindSmoke() {
  return <div className="bg-black text-white" data-testid="box">styled</div>;
}

describe('tailwind', () => {
  it('renders a styled element', () => {
    render(<TailwindSmoke />);
    expect(screen.getByTestId('box').textContent).toBe('styled');
  });
});
