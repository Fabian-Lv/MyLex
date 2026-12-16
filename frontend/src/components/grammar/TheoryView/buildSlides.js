/**
 * Normalizes a grammar rule entry from either structured object or legacy string format.
 */
export function normalizeRule(ruleEntry, conceptExamples = []) {
  if (ruleEntry && typeof ruleEntry === 'object') {
    return {
      word: ruleEntry.word || 'Grammar Rule',
      rule: ruleEntry.rule || '',
      examples: ruleEntry.examples || ruleEntry.Examples || []
    };
  }

  const str = String(ruleEntry || '');
  const colonIdx = str.indexOf(':');
  if (colonIdx > 0 && colonIdx < 60) {
    return {
      word: str.slice(0, colonIdx).trim(),
      rule: str.slice(colonIdx + 1).trim(),
      examples: conceptExamples
    };
  }

  return {
    word: 'Grammar Rule',
    rule: str,
    examples: conceptExamples
  };
}

/**
 * Builds the flat presentation slide deck from a grammar theory object.
 * Order: Intro -> (Concept Map + Rule slides) per concept -> Common Mistakes -> Completion.
 */
export function buildTheoryDeck(theory) {
  const rawConcepts =
    theory?.concepts && theory.concepts.length > 0
      ? theory.concepts
      : theory?.sections && theory.sections.length > 0
        ? theory.sections.map((s) => ({
            concept: s.heading,
            content: s.description,
            rules: s.rules || [],
            examples: s.examples || []
          }))
        : [];

  const concepts = rawConcepts.map((c) => ({
    ...c,
    normalizedRules: (c.rules || []).map((r) => normalizeRule(r, c.examples || []))
  }));

  const mistakes = theory?.common_mistakes || [];
  const manifest = theory?.audio_manifest || {};
  const slides = [];
  const conceptSlideMap = {};
  const totalRulesCount = concepts.reduce((acc, c) => acc + c.normalizedRules.length, 0);
  const title = theory?.title || 'Grammar Theory';
  const summary = theory?.summary || '';

  const makeStep = (id, text) => ({
    id,
    audioUrl: manifest[id] || null,
    text
  });

  // 1. Intro Slide
  const introSteps = [
    makeStep('intro_main', `${title}. ${summary}`.trim()),
    ...concepts.map((c, cIdx) =>
      makeStep(`intro_concept_${cIdx}`, `Concept ${cIdx + 1}: ${c.concept}.`)
    )
  ];

  slides.push({
    type: 'intro',
    title,
    level: theory?.level_range || 'B2',
    summary,
    conceptsCount: concepts.length,
    rulesCount: totalRulesCount,
    mistakesCount: mistakes.length,
    steps: introSteps
  });

  // 2. Concepts -> Concept Map + Individual Rule Slides
  concepts.forEach((c, cIdx) => {
    const mapSlideIdx = slides.length;
    conceptSlideMap[cIdx] = mapSlideIdx;

    const mapSteps = [
      makeStep(
        `concept_${cIdx}_main`,
        `Concept ${cIdx + 1}: ${c.concept}. ${c.content || ''}`.trim()
      ),
      ...c.normalizedRules.map((ruleObj, rIdx) =>
        makeStep(`concept_${cIdx}_node_${rIdx}`, `Rule ${rIdx + 1}: ${ruleObj.word}.`)
      )
    ];

    const mapSlide = {
      type: 'concept_map',
      conceptIndex: cIdx + 1,
      totalConcepts: concepts.length,
      concept: c.concept,
      content: c.content,
      ruleNodes: [],
      steps: mapSteps
    };
    slides.push(mapSlide);

    c.normalizedRules.forEach((ruleObj, rIdx) => {
      const ruleSlideIdx = slides.length;

      mapSlide.ruleNodes.push({
        word: ruleObj.word,
        slideIndex: ruleSlideIdx,
        ruleNumber: rIdx + 1
      });

      const ruleSteps = [
        makeStep(
          `rule_${cIdx}_${rIdx}_main`,
          `${ruleObj.word}. ${ruleObj.rule || ''}`.trim()
        ),
        ...(ruleObj.examples || []).map((ex, eIdx) => {
          const sentence = typeof ex === 'string' ? ex : ex.sentence;
          const explanation = typeof ex === 'string' ? null : ex.explanation;
          const exText = explanation
            ? `Example ${eIdx + 1}: ${sentence}. ${explanation}`
            : `Example ${eIdx + 1}: ${sentence}`;
          return makeStep(`rule_${cIdx}_${rIdx}_ex_${eIdx}`, exText);
        })
      ];

      slides.push({
        type: 'rule',
        conceptTitle: c.concept,
        conceptIndex: cIdx + 1,
        conceptMapSlideIndex: mapSlideIdx,
        ruleIndex: rIdx + 1,
        totalRulesInConcept: c.normalizedRules.length,
        data: ruleObj,
        steps: ruleSteps
      });
    });
  });

  // 3. Common Mistake Slides
  mistakes.forEach((m, idx) => {
    const mistakeSteps = [
      makeStep(
        `mistake_${idx}_intro`,
        `Common pitfall ${idx + 1}. Pay close attention to this high-frequency error.`
      ),
      makeStep(`mistake_${idx}_wrong`, `Avoid saying: ${m.mistake}`),
      makeStep(`mistake_${idx}_correct`, `Instead, say: ${m.correction}`)
    ];
    if (m.why) {
      mistakeSteps.push(makeStep(`mistake_${idx}_why`, m.why));
    }

    slides.push({
      type: 'mistake',
      index: idx + 1,
      total: mistakes.length,
      data: m,
      steps: mistakeSteps
    });
  });

  // 4. Completion Slide
  slides.push({
    type: 'completion',
    title: theory?.title || 'Topic Overview',
    conceptsCount: concepts.length,
    rulesCount: totalRulesCount,
    mistakesCount: mistakes.length,
    steps: [
      makeStep(
        'completion',
        `Theory presentation completed! You have reviewed all ${concepts.length} concepts, ${totalRulesCount} rules, and ${mistakes.length} common examination traps for ${theory?.title || 'this topic'}.`
      )
    ]
  });

  return { slides, concepts, conceptSlideMap };
}
