import { ToolDecorator as Tool, ExecutionContext, Injectable, z } from '@nitrostack/core';
import { PizzazService } from './pizzaz.service.js';

const AddSyllabusSchema = z.object({
    subject: z.string().describe('Name of the subject (e.g., Operating Systems, DBMS)'),
    examDate: z.string().describe('Exam date in YYYY-MM-DD format'),
    topics: z.array(z.string()).describe('List of syllabus topics to cover'),
});

const GeneratePlanSchema = z.object({
    subject: z.string().describe('Subject name to create a study schedule for'),
    dailyHours: z.number().min(1).max(16).default(3).describe('Hours the student can study per day'),
});

const MarkTopicSchema = z.object({
    subject: z.string().describe('Subject name'),
    topic: z.string().describe('Topic name or keyword'),
    status: z.enum(['pending', 'weak', 'mastered']).describe('New status of the topic'),
});

const QuizSchema = z.object({
    topic: z.string().describe('Topic name for which to generate practice questions'),
    difficulty: z.enum(['easy', 'medium', 'hard']).default('medium').describe('Difficulty level'),
});

@Injectable({ deps: [PizzazService] })
export class PizzazTools {
    constructor(private readonly studyService: PizzazService) {}

    @Tool({
        name: 'list_subjects',
        description: 'Lists all saved subjects, exam dates, and topic mastery statuses.',
        inputSchema: z.object({}),
    })
    async listSubjects(_args: Record<string, never>, _ctx: ExecutionContext) {
        const subjects = this.studyService.getAllSubjects();
        return {
            totalSubjects: subjects.length,
            subjects,
        };
    }

    @Tool({
        name: 'add_syllabus',
        description: 'Adds a new subject with its exam date and list of syllabus topics.',
        inputSchema: AddSyllabusSchema,
    })
    async addSyllabus(args: z.infer<typeof AddSyllabusSchema>, _ctx: ExecutionContext) {
        const created = this.studyService.addSubjectSyllabus(
            args.subject,
            args.examDate,
            args.topics
        );
        return {
            status: 'added',
            plan: created,
        };
    }

    @Tool({
        name: 'generate_study_plan',
        description:
            'Generates a prioritized day-by-day study schedule for a subject, placing weak topics first.',
        inputSchema: GeneratePlanSchema,
    })
    async generateStudyPlan(args: z.infer<typeof GeneratePlanSchema>, _ctx: ExecutionContext) {
        const plan = this.studyService.buildStudySchedule(args.subject, args.dailyHours);
        if (!plan) {
            return {
                error: `Subject "${args.subject}" not found. Available subjects: ${this.studyService
                    .getAllSubjects()
                    .map((s) => s.subject)
                    .join(', ')}`,
            };
        }
        return plan;
    }

    @Tool({
        name: 'mark_topic_status',
        description: 'Updates a topic status to weak, pending, or mastered to adjust study priority.',
        inputSchema: MarkTopicSchema,
    })
    async markTopicStatus(args: z.infer<typeof MarkTopicSchema>, _ctx: ExecutionContext) {
        return this.studyService.markTopicStatus(args.subject, args.topic, args.status);
    }

    @Tool({
        name: 'generate_practice_quiz',
        description:
            'Prepares a structured 3-question conceptual MCQ quiz prompt for any study topic.',
        inputSchema: QuizSchema,
    })
    async generatePracticeQuiz(args: z.infer<typeof QuizSchema>, _ctx: ExecutionContext) {
        return {
            topic: args.topic,
            difficulty: args.difficulty,
            questionCount: 3,
            promptInstruction: `Create 3 ${args.difficulty}-level multiple-choice questions on "${args.topic}". Format each with 4 options (A, B, C, D), followed by an Answer Key with 1-line explanations.`,
        };
    }
}