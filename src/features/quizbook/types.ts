export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface CreateQuizbookReq {
    title: string;
    description?: string;
    tags: string[];
    difficulty: Difficulty;
    coverImageS3Key?: string;
}

export interface QuizbookId {
    id: number;
}

export interface Quizbook {
    id: string;
    title: string;
    description?: string;
    difficulty: Difficulty;
    tags: string[];
    questionCount: number;
    createdAt: string; // ISO
}

export interface QuizbookDetail {
    id: number;
    title: string;
    description?: string;
    difficulty: Difficulty;
    tags: string[];
    coverImageUrl: string;
    author: {
        id: number;
        name: string;
    };
    createdAt: string;
    updatedAt: string;
}
