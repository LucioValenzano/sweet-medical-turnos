import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test("renders patient appointments management screen", () => {
  render(<App />);

  expect(
    screen.getByRole("heading", { name: /visualizar \/ gestionar turnos/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("navigation", { name: /navegacion del modulo paciente/i }),
  ).toBeInTheDocument();
});
