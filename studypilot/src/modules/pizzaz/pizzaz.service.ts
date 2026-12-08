import { Injectable } from '@nitrostack/core';
import { INITIAL_SUBJECTS, type SubjectPlan, type StudyTopic } from './pizzaz.data.js';

@Injectable()
export class PizzazService {
    private subjects: Record<string, SubjectPlan> = { ...INITIAL_SUBJECTS };

    getAllSubjects(): SubjectPlan[] {
        return Object.values(this.subjects);
    }

    getSubject(subjectName: string): SubjectPlan | undefined {
        const key = Object.keys(this.subjects).find(
            (k) => k.toLowerCase() === subjectName.toLowerCase()
        );
        return key ? this.subjects[key] : undefined;
    }

    addSubjectSyllabus(subject: string, examDate: string, topicNames: string[]): SubjectPlan {
        const topics: StudyTopic[] = topicNames.map((name) => ({
            name: name.trim(),
            status: 'pending',
            estimatedHours: 3,
        }));

        const plan: SubjectPlan = { subject, examDate, topics };
        this.subjects[subject] = plan;
        return plan;
    }

    markTopicStatus(
        subjectName: string,
        topicQuery: string,
        status: 'pending' | 'weak' | 'mastered'
    ): { success: boolean; message: string; updatedTopic?: StudyTopic } {
        const record = this.getSubject(subjectName);
        if (!record) {
            return { success: false, message: `Subject "${subjectName}" not found.` };
        }

        const topic = record.topics.find((t) =>
            t.name.toLowerCase().includes(topicQuery.toLowerCase())
        );

        if (!topic) {
            return {
                success: false,
                message: `Topic "${topicQuery}" not found in ${record.subject}.`,
            };
        }

        topic.status = status;
        return {
            success: true,
            message: `Marked "${topic.name}" in ${record.subject} as ${status.toUpperCase()}.`,
            updatedTopic: topic,
        };
    }

    buildStudySchedule(subjectName: string, dailyHours: number) {
        const record = this.getSubject(subjectName);
        if (!record) {
            return null;
        }

        const remaining = record.topics.filter((t) => t.status !== 'mastered');
        remaining.sort((a, b) => (a.status === 'weak' ? -1 : b.status === 'weak' ? 1 : 0));

        const schedule = remaining.map((topic, index) => ({
            day: `Day ${index + 1}`,
            topic: topic.name,
            priority: topic.status === 'weak' ? 'HIGH (Weak Topic)' : 'Normal',
            recommendedHours: Math.min(dailyHours, topic.estimatedHours),
        }));

        return {
            subject: record.subject,
            examDate: record.examDate,
            dailyHoursGoal: dailyHours,
            totalRemainingTopics: remaining.length,
            schedule,
        };
    }
}