import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@/locales/i18n';
import UrlEncoderTool from '@/features/developer-tools/UrlEncoderTool';
import UuidGeneratorTool from '@/features/developer-tools/UuidGeneratorTool';
import HtmlPreviewTool from '@/features/developer-tools/HtmlPreviewTool';
import StudyPlannerTool from '@/features/student-tools/StudyPlannerTool';
import TypingSpeedTestTool from '@/features/student-tools/TypingSpeedTestTool';
import ResumeBuilderTool from '@/features/student-tools/ResumeBuilderTool';
import ExpenseTrackerTool from '@/features/business-tools/ExpenseTrackerTool';
import UdhaarManagerTool from '@/features/business-tools/UdhaarManagerTool';
import ImageToTextTool from '@/features/image-tools/ImageToTextTool';
import CompressPdfTool from '@/features/pdf-tools/CompressPdfTool';
import ProtectPdfTool from '@/features/pdf-tools/ProtectPdfTool';
import UnlockPdfTool from '@/features/pdf-tools/UnlockPdfTool';
import BackgroundRemoverTool from '@/features/image-tools/BackgroundRemoverTool';

vi.mock('tesseract.js', () => ({
  createWorker: vi.fn(),
}));

describe('Remaining Active Tools Functional Verification', () => {
  it('UrlEncoderTool encodes and decodes URL strings', () => {
    render(<UrlEncoderTool />);
    const input = screen.getByPlaceholderText(/Enter URL/i);
    fireEvent.change(input, { target: { value: 'hello world&a=1' } });
    fireEvent.click(screen.getByRole('button', { name: /^Encode$/i }));
    const textareas = screen.getAllByRole('textbox');
    expect(textareas[1].value).toBe('hello%20world%26a%3D1');
  });

  it('UuidGeneratorTool generates valid UUID v4 values', () => {
    render(<UuidGeneratorTool />);
    const textarea = screen.getByRole('textbox');
    const lines = textarea.value.trim().split('\n');
    expect(lines).toHaveLength(5);
    expect(lines[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  it('HtmlPreviewTool isolates preview in sandboxed iframe with JS disabled by default', () => {
    render(<HtmlPreviewTool />);
    const iframe = screen.getByTitle(/Sandboxed HTML Preview/i);
    expect(iframe.getAttribute('sandbox')).toBe('');
  });

  it('StudyPlannerTool adds and displays tasks', () => {
    render(<StudyPlannerTool />);
    fireEvent.change(screen.getByPlaceholderText(/Task title/i), {
      target: { value: 'Revise Calculus' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add/i }));
    expect(screen.getByText('Revise Calculus')).toBeInTheDocument();
  });

  it('TypingSpeedTestTool renders passage and metrics', () => {
    render(<TypingSpeedTestTool />);
    expect(screen.getByText(/WPM:/i)).toBeInTheDocument();
    expect(screen.getByText(/Accuracy:/i)).toBeInTheDocument();
  });

  it('ResumeBuilderTool updates live preview and exposes PDF export', () => {
    render(<ResumeBuilderTool />);
    fireEvent.change(screen.getByPlaceholderText(/Full Name/i), {
      target: { value: 'Priya Verma' },
    });
    expect(screen.getByRole('heading', { name: 'Priya Verma' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Export Selectable PDF/i })).toBeInTheDocument();
  });

  it('ExpenseTrackerTool and UdhaarManagerTool prompt sign-in when unauthenticated', () => {
    render(
      <MemoryRouter>
        <ExpenseTrackerTool />
        <UdhaarManagerTool />
      </MemoryRouter>
    );
    expect(screen.getByRole('button', { name: /Sign In to Track Expenses/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In to Manage Ledger/i })).toBeInTheDocument();
  });

  it('ImageToTextTool exposes English/Hindi OCR options, Extract button, and Reset control', () => {
    render(
      <ImageToTextTool
        tool={{
          id: 'image-to-text',
          name: 'Image to Text',
          acceptedFormats: ['image/png', 'image/jpeg', 'image/webp'],
          maxFileSizeMB: 15,
        }}
      />
    );
    const select = screen.getByLabelText(/OCR Language/i);
    expect(select).toHaveValue('eng');
    fireEvent.change(select, { target: { value: 'hin' } });
    expect(select).toHaveValue('hin');
    expect(screen.getByRole('button', { name: /Extract Text/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Reset/i })).toBeInTheDocument();
  });

  it('renders CompressPdfTool, ProtectPdfTool, UnlockPdfTool, and BackgroundRemoverTool controls', () => {
    render(
      <div>
        <CompressPdfTool tool={{ acceptedFormats: ['application/pdf'], maxFileSizeMB: 50 }} />
        <ProtectPdfTool tool={{ acceptedFormats: ['application/pdf'], maxFileSizeMB: 50 }} />
        <UnlockPdfTool tool={{ acceptedFormats: ['application/pdf'], maxFileSizeMB: 50 }} />
        <BackgroundRemoverTool
          tool={{ acceptedFormats: ['image/png', 'image/jpeg', 'image/webp'], maxFileSizeMB: 20 }}
        />
      </div>
    );
    expect(screen.getByRole('button', { name: /^Compress PDF$/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^Protect PDF$/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^Unlock PDF$/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Remove Background/i })).toBeDisabled();
    expect(screen.getByLabelText(/Password \(AES-256\)/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Transparent PNG/i })).toBeInTheDocument();
  });
});
