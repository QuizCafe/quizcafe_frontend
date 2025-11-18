// src/features/quiz/types.ts
export type QuizType = "MULTIPLE_CHOICE" | "OX" | "SHORT_ANSWER";

export interface QuizBodyMCQ {
    type: "MULTIPLE_CHOICE";
    question: string;
    choices: string[];
    answerIndex: number; // 0-based
}

export interface QuizBodyOX {
    type: "OX";
    question: string;
    answer: boolean;
}

export interface QuizBodySA {
    type: "SHORT_ANSWER";
    question: string;
    answer: string;
}

export type QuizBody = QuizBodyMCQ | QuizBodyOX | QuizBodySA;

export interface QuizItemDTO {
    id: number;
    type: QuizType;
    body: QuizBody;
    imageS3Url?: string | null;
    explanation?: string | null;
}

// GET /quizbooks/:id/quizzes
export type QuizListData = { quizzes: QuizItemDTO[] };

// 생성/수정 요청은 "중첩 body 없음" + quizbookId 불필요
export type QuizCreateRequest =
    | { type: "MULTIPLE_CHOICE"; question: string; choices: string[]; answerIndex: number; imageS3Key?: string | null; explanation?: string | null }
    | { type: "OX"; question: string; answer: boolean; imageS3Key?: string | null; explanation?: string | null }
    | { type: "SHORT_ANSWER"; question: string; answer: string; imageS3Key?: string | null; explanation?: string | null };

export type QuizUpdateRequest = QuizCreateRequest;

export interface GenerateAiQuizzesRequest {
    prompt: string
    url?: string
    questionCount: number
}

