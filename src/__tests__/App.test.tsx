import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import App from '../App';

function renderWithRouter(initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<h1>noesismirror</h1>} />
          <Route path="p/:personId" element={<p>World page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('App', () => {
  it('renders the project name on the root route', () => {
    renderWithRouter(['/']);
    expect(screen.getByText(/noesismirror/i)).toBeInTheDocument();
  });

  it('renders child routes inside the App shell', () => {
    renderWithRouter(['/p/harshita']);
    expect(screen.getByText(/World page/i)).toBeInTheDocument();
  });
});
