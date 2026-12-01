import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { LoginPage } from '@/pages/LoginPage';
import { PublicTracePage } from '@/pages/PublicTracePage';

describe('TraceRoot UI Smoke Tests', () => {
  it('renders login page with demo account shortcuts and language toggle', () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <LanguageProvider>
            <MemoryRouter>
              <LoginPage />
            </MemoryRouter>
          </LanguageProvider>
        </AuthProvider>
      </ToastProvider>,
    );

    expect(screen.getByRole('button', { name: 'Admin' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Farmer/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buyer' })).toBeInTheDocument();
  });

  it('renders public QR traceability page for demo batch', async () => {
    render(
      <MemoryRouter initialEntries={['/trace/TR-2026-ARO-84A1']}>
        <Routes>
          <Route path="/trace/:batchId" element={<PublicTracePage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Batch TR-2026-ARO-84A1')).toBeInTheDocument();
    });
    expect(screen.getByText('Grade A')).toBeInTheDocument();
    expect(screen.getByText('Karim Uddin')).toBeInTheDocument();
  });
});
