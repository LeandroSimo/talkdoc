import { render, screen, waitFor } from '@testing-library/react';
import { ProcessingStatus } from '@/components/ProcessingStatus';

// Obtém o fetch mockado
const mockFetch = global.fetch as jest.Mock;

describe('ProcessingStatus Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    // Configura o mock para retornar o estado de processamento
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'processing' }),
    });

    render(<ProcessingStatus documentId="doc-123" />);

    // Verifica se o componente renderiza a UI de processamento
    expect(screen.getByText('Processando Documento')).toBeInTheDocument();
    expect(screen.getByText('Upload concluído')).toBeInTheDocument();
    expect(screen.getByText('Extraindo texto e gerando vetores...')).toBeInTheDocument();
  });

  it('renders error state when api returns error status', async () => {
    // Configura o mock para retornar o estado de erro
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'error', error_message: 'PDF corrompido' }),
    });

    render(<ProcessingStatus documentId="doc-123" />);

    // Aguarda a atualização do estado
    await waitFor(() => {
      expect(screen.getByText('Erro no processamento')).toBeInTheDocument();
    });
    
    // Verifica se a mensagem de erro específica e os botões de ação são exibidos
    expect(screen.getByText('PDF corrompido')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Recarregar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Voltar para Início/i })).toBeInTheDocument();
  });
  
  it('handles network failure gracefully', async () => {
    // Configura o mock para falhar
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    render(<ProcessingStatus documentId="doc-123" />);

    // Deve continuar exibindo o estado de processamento enquanto aguarda a próxima verificação
    expect(screen.getByText('Processando Documento')).toBeInTheDocument();
  });
});
