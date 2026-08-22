import '@testing-library/jest-dom';

// Mock do useRouter e useParams
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
      refresh: jest.fn(),
    };
  },
  useParams() {
    return { id: 'doc-123' };
  },
}));

// Mock global do fetch
global.fetch = jest.fn();
