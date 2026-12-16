import { yourLists } from './yourLists';
import { addVocabulary } from './addVocabulary';
import { visualMemory } from './visualMemory';
import { passiveRepetition } from './passiveRepetition';
import { synonymsAntonyms } from './synonymsAntonyms';
import { hangman } from './hangman';

export const vocabularyGames = {
    id: "Vocabulary & Interactive Games",
    label: "Vocabulary & Games",
    items: [yourLists, addVocabulary, visualMemory, passiveRepetition, synonymsAntonyms, hangman]
};

export { yourLists, addVocabulary, visualMemory, passiveRepetition, synonymsAntonyms, hangman };
