export interface StudyTopic {
    name: string;
    status: 'pending' | 'weak' | 'mastered';
    estimatedHours: number;
}
export interface SubjectPlan {
    subject: string;
    examDate: string;
    topics: StudyTopic[];
}

export const INITIAL_SUBJECTS: Record<string, SubjectPlan> = {
    'Data Structures': {
        subject: 'Data Structures',
        examDate: '2026-12-20',
        topics: [
            { name: 'Arrays & Strings', status: 'mastered', estimatedHours: 2 },
            { name: 'Recursion & Backtracking', status: 'weak', estimatedHours: 4 },
            { name: 'Trees & Graphs', status: 'pending', estimatedHours: 5 },
            { name: 'Dynamic Programming', status: 'weak', estimatedHours: 6 },
        ],
    },
    'Python & AI Basics': {
        subject: 'Python & AI Basics',
        examDate: '2026-12-24',
        topics: [
            { name: 'Python Dictionaries & Loops', status: 'mastered', estimatedHours: 2 },
            { name: 'NumPy & Pandas', status: 'pending', estimatedHours: 3 },
            { name: 'Linear Regression & ML Intro', status: 'weak', estimatedHours: 4 },
        ],
    },
};