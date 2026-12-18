import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import TheoryView from '../../src/components/grammar/TheoryView';
import { buildTheoryDeck } from '../../src/components/grammar/TheoryView/buildSlides';

const sampleTheory = {
  topic_slug: 'conditionals',
  title: 'Conditionals',
  level_range: 'B1-C1',
  summary: 'Master conditionals in English.',
  concepts: [
    {
      concept: 'Zero Conditional',
      content: 'Scientific truths.',
      rules: [
        {
          word: 'If + Present, Present',
          rule: 'Used for general truths.',
          examples: [
            { sentence: 'If you heat ice, it melts.', explanation: 'Physical law.' },
            { sentence: 'If it rains, the ground gets wet.', explanation: 'Always true.' }
          ]
        }
      ]
    }
  ],
  common_mistakes: [
    {
      mistake: 'If I will go, I tell you.',
      correction: 'If I go, I will tell you.',
      why: 'Do not use will in the if-clause.'
    }
  ],
  audio_manifest: {
    intro_main: '/static/theory_audio/en/conditionals/intro_main.mp3',
    intro_concept_0: '/static/theory_audio/en/conditionals/intro_concept_0.mp3',
    concept_0_main: '/static/theory_audio/en/conditionals/concept_0_main.mp3',
    concept_0_node_0: '/static/theory_audio/en/conditionals/concept_0_node_0.mp3',
    rule_0_0_main: '/static/theory_audio/en/conditionals/rule_0_0_main.mp3',
    rule_0_0_ex_0: '/static/theory_audio/en/conditionals/rule_0_0_ex_0.mp3',
    rule_0_0_ex_1: '/static/theory_audio/en/conditionals/rule_0_0_ex_1.mp3',
    mistake_0_intro: '/static/theory_audio/en/conditionals/mistake_0_intro.mp3',
    mistake_0_wrong: '/static/theory_audio/en/conditionals/mistake_0_wrong.mp3',
    mistake_0_correct: '/static/theory_audio/en/conditionals/mistake_0_correct.mp3',
    mistake_0_why: '/static/theory_audio/en/conditionals/mistake_0_why.mp3',
    completion: '/static/theory_audio/en/conditionals/completion.mp3'
  }
};

describe('buildTheoryDeck', () => {
  it('builds ordered steps with pre-saved audio URLs for every slide type', () => {
    const { slides } = buildTheoryDeck(sampleTheory);
    expect(slides).toHaveLength(5);
    expect(slides[0].steps.map((s) => s.id)).toEqual(['intro_main', 'intro_concept_0']);
    expect(slides[0].steps[0].audioUrl).toBe('/static/theory_audio/en/conditionals/intro_main.mp3');
    expect(slides[2].steps.map((s) => s.id)).toEqual([
      'rule_0_0_main',
      'rule_0_0_ex_0',
      'rule_0_0_ex_1'
    ]);
    expect(slides[3].steps.map((s) => s.id)).toEqual([
      'mistake_0_intro',
      'mistake_0_wrong',
      'mistake_0_correct',
      'mistake_0_why'
    ]);
    expect(slides[4].steps.map((s) => s.id)).toEqual(['completion']);
  });
});

describe('TheoryView synchronized audio & progressive reveal', () => {
  let createdAudios = [];

  beforeEach(() => {
    vi.useFakeTimers();
    createdAudios = [];

    class MockAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
        this.paused = false;
        this.currentTime = 0;
        this.onended = null;
        this.onerror = null;
        this.play = vi.fn(() => Promise.resolve());
        this.pause = vi.fn(() => {
          this.paused = true;
        });
        createdAudios.push(this);
      }
    }

    global.Audio = MockAudio;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('reveals elements one by one as each pre-saved audio clip finishes', async () => {
    render(<TheoryView theory={sampleTheory} onContinueToExercises={vi.fn()} />);

    // Initially, only step 0 (title & summary) is shown; concept card is NOT visible yet
    expect(screen.getByText('Conditionals')).toBeInTheDocument();
    expect(screen.getByText('Master conditionals in English.')).toBeInTheDocument();
    expect(screen.queryByText('Zero Conditional')).not.toBeInTheDocument();

    // Advance past initial 260ms delay so intro_main starts playing
    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    const mainAudio = createdAudios.find((a) => a.src.endsWith('/intro_main.mp3'));
    expect(mainAudio).toBeDefined();
    expect(mainAudio.play).toHaveBeenCalled();

    // Trigger onended for intro_main -> should reveal Concept 1 card and start intro_concept_0.mp3
    await act(async () => {
      mainAudio.onended();
    });

    expect(screen.getByText('Zero Conditional')).toBeInTheDocument();
    const conceptAudio = createdAudios.filter((a) => a.src.endsWith('/intro_concept_0.mp3')).pop();
    expect(conceptAudio).toBeDefined();
    expect(conceptAudio.play).toHaveBeenCalled();
  });

  it('allows revealing all elements immediately with Show All button', () => {
    render(<TheoryView theory={sampleTheory} onContinueToExercises={vi.fn()} />);
    expect(screen.queryByText('Zero Conditional')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Show All'));
    expect(screen.getByText('Zero Conditional')).toBeInTheDocument();
  });
});
