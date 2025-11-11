import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/api";
import type {
    QuizListData,
    QuizCreateRequest,
    QuizUpdateRequest,
    QuizItemDTO,
} from "./types";

export async function getQuizzes(id: number) {
    return api<ApiResponse<QuizListData>>(`/web/quiz-books/${id}/quizzes`, {
        method: 'GET',
    })
}

export async function getQuiz(quizbookId: number, quizId: number) {
    return api<ApiResponse<QuizItemDTO>>(`/web/quiz-books/${quizbookId}/quizzes/${quizId}`, {
        method: 'GET',
    })
}

export async function createQuiz(id: number, body: QuizCreateRequest) {
    return api<ApiResponse<null>>(`/web/quiz-books/${id}/quizzes`, {
        method: 'POST',
        body: JSON.stringify(body),
    })
}

export async function updateQuiz(quizbookId: number, quizId: number, body: QuizUpdateRequest) {
    return api<ApiResponse<null>>(`/web/quiz-books/${quizbookId}/quizzes/${quizId}`, {
        method: 'PUT',
        body: JSON.stringify(body),
    })
}

export async function deleteQuiz(quizbookId: number, quizId: number) {
    return api<ApiResponse<null>>(`/web/quiz-books/${quizbookId}/quizzes/${quizId}`, {
        method: 'DELETE',
    })
}