import { globalDictionary } from './globalDictionary';
import { performanceStats } from './performanceStats';
import { writingStudio } from './writingStudio';
import { pronunciation } from './pronunciation';

export const toolsAnalytics = {
    id: "Tools & Analytics",
    label: "Tools & Analytics",
    items: [globalDictionary, performanceStats, writingStudio, pronunciation]
};

export { globalDictionary, performanceStats, writingStudio, pronunciation };
