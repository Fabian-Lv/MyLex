import { theoryGrammar } from './theoryGrammar';
import { cambridgeExam } from './cambridgeExam';
import { vocabularyGames } from './vocabularyGames';
import { toolsAnalytics } from './toolsAnalytics';

export const dashboardCategories = [
    theoryGrammar,
    cambridgeExam,
    vocabularyGames,
    toolsAnalytics
];

export const categories = Object.fromEntries(
    dashboardCategories.map((category) => [category.id, category.items])
);

export const filterTabs = [
    { id: 'all', label: 'All Modules' },
    ...dashboardCategories.map((category) => ({ id: category.id, label: category.label }))
];

export { theoryGrammar, cambridgeExam, vocabularyGames, toolsAnalytics };
