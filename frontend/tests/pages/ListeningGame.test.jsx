import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ListeningGame from '../../src/pages/games/ListeningGame';
import * as useListeningGameHook from '../../src/hooks/games/useListeningGame';

vi.mock('../../src/hooks/games/useListeningGame', () => ({
  useListeningGame: vi.fn()
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('ListeningGame Page', () => {
  const mockGameState = {
    lists: [{ id: 1, name: 'List 1' }], loading: false, showGame: false,
    shuffledWords: [], index: 0, userAnswers: {}, setUserAnswers: vi.fn(),
    gameStatus: 'playing', selectedListId: null, setSelectedListId: vi.fn(),
    score: { correct: 0, wrong: 0 }, setGameStatus: vi.fn(),
    loadLists: vi.fn(), startGame: vi.fn(), handleAnswer: vi.fn(), nextLevel: vi.fn(),
    quitGame: vi.fn(), playFullAudio: vi.fn(), subIndex: 0, setSubIndex: vi.fn(),
    inputRef: { current: null }, currentWord: null, puzzle: null,
    overrideLang: 'auto', setOverrideLang: vi.fn(), audioState: 'stopped', toggleAudio: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    useListeningGameHook.useListeningGame.mockReturnValue(mockGameState);
  });

  it('renders list selection initially', () => {
    render(
      <MemoryRouter>
        <ListeningGame />
      </MemoryRouter>
    );
    expect(screen.getByText('Sharpen your ears')).toBeInTheDocument();
    expect(screen.getByText('List 1')).toBeInTheDocument();
  });

  it('renders game UI when playing with examples', () => {
    const word = { name: 'Test', meaning: 'Testing', examples: ['This is a test.'] };
    useListeningGameHook.useListeningGame.mockReturnValue({
      ...mockGameState,
      showGame: true,
      shuffledWords: [word],
      currentWord: word,
      puzzle: {
        examples: [[
          { type: 'text', content: 'This is a' },
          { type: 'blank', id: '0', correct: 'test', isMain: true }
        ]]
      },
      index: 0,
      userAnswers: {}
    });

    render(
      <MemoryRouter>
        <ListeningGame />
      </MemoryRouter>
    );

    expect(screen.getByText('What did you hear?')).toBeInTheDocument();
    expect(screen.getByTitle('Play Audio')).toBeInTheDocument();
    
    // There should be input for "test" (since it's the main word)
    const inputs = screen.getAllByRole('textbox');
    expect(inputs.length).toBeGreaterThan(0);
  });

  it('renders simple input when no examples', () => {
    const word = { name: 'Word', meaning: 'Just a word', examples: [] };
    useListeningGameHook.useListeningGame.mockReturnValue({
      ...mockGameState,
      showGame: true,
      shuffledWords: [word],
      currentWord: word,
      index: 0,
      userAnswers: {}
    });

    render(
      <MemoryRouter>
        <ListeningGame />
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText('???')).toBeInTheDocument();
  });

  it('calls handleAnswer when verify button clicked', () => {
    const word = { name: 'Test', meaning: 'Testing', examples: [] };
    useListeningGameHook.useListeningGame.mockReturnValue({
      ...mockGameState,
      showGame: true,
      shuffledWords: [word],
      currentWord: word,
      index: 0,
      userAnswers: { main: 'test' }
    });

    render(
      <MemoryRouter>
        <ListeningGame />
      </MemoryRouter>
    );

    const verifyBtn = screen.getByText('Verify Example');
    fireEvent.click(verifyBtn);
    expect(mockGameState.handleAnswer).toHaveBeenCalled();
  });

  it('shows success message when gameStatus is won', () => {
    const word = { name: 'Test', meaning: 'Testing', examples: [] };
    useListeningGameHook.useListeningGame.mockReturnValue({
      ...mockGameState,
      showGame: true,
      gameStatus: 'won',
      shuffledWords: [word],
      currentWord: word,
      index: 0,
    });

    render(
      <MemoryRouter>
        <ListeningGame />
      </MemoryRouter>
    );

    expect(screen.getByText('✓ Perfectly Done!')).toBeInTheDocument();
    expect(screen.getByText(/The spoken word was/i)).toBeInTheDocument();
  });
});
