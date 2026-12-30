import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@/locales/i18n';
import { useAuthStore } from '@/stores/authStore';
import AiResumeAnalyzerTool from '@/features/ai-tools/AiResumeAnalyzerTool';

describe('Phase 7 AI Privacy Consent & UI Controls', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('requires login and explicit privacy consent before submitting AI request', () => {
    render(
      <MemoryRouter>
        <AiResumeAnalyzerTool />
      </MemoryRouter>
    );
    expect(screen.getByText(/sign in/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Analyze Resume/i })).toBeDisabled();
  });

  it('enables submit button only after authenticated user checks consent', () => {
    useAuthStore.getState().setSession({
      user: { id: 'u1', name: 'Test User', role: 'USER' },
      accessToken: 'tok',
    });

    render(
      <MemoryRouter>
        <AiResumeAnalyzerTool />
      </MemoryRouter>
    );

    const btn = screen.getByRole('button', { name: /Analyze Resume/i });
    expect(btn).toBeDisabled();

    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(btn).not.toBeDisabled();
  });
});
