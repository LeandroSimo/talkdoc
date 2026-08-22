import { render, screen, fireEvent } from '@testing-library/react';
import { DeleteConfirmModal } from '@/components/DeleteConfirmModal';

describe('DeleteConfirmModal Component', () => {
  it('does not render when isOpen is false', () => {
    render(
      <DeleteConfirmModal
        isOpen={false}
        documentName="meu_documento.pdf"
        isDeleting={false}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );

    expect(screen.queryByText('Excluir Documento')).not.toBeInTheDocument();
  });

  it('renders correctly with document name when isOpen is true', () => {
    render(
      <DeleteConfirmModal
        isOpen={true}
        documentName="meu_documento.pdf"
        isDeleting={false}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );

    expect(screen.getByText('Excluir Documento')).toBeInTheDocument();
    expect(screen.getByText(/meu_documento\.pdf/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sim, excluir' })).toBeInTheDocument();
  });

  it('triggers onCancel when Cancel button is clicked', () => {
    const handleCancel = jest.fn();
    render(
      <DeleteConfirmModal
        isOpen={true}
        documentName="meu_documento.pdf"
        isDeleting={false}
        onConfirm={jest.fn()}
        onCancel={handleCancel}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(handleCancel).toHaveBeenCalledTimes(1);
  });

  it('triggers onConfirm when Delete button is clicked', () => {
    const handleConfirm = jest.fn();
    render(
      <DeleteConfirmModal
        isOpen={true}
        documentName="meu_documento.pdf"
        isDeleting={false}
        onConfirm={handleConfirm}
        onCancel={jest.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Sim, excluir' }));
    expect(handleConfirm).toHaveBeenCalledTimes(1);
  });

  it('shows loading state when isDeleting is true', () => {
    render(
      <DeleteConfirmModal
        isOpen={true}
        documentName="meu_documento.pdf"
        isDeleting={true}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );

    expect(screen.getByText('Excluindo...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Excluindo\.\.\./i })).toBeDisabled();
  });
});
