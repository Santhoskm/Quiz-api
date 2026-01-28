const API_BASE_URL = 'http://192.168.29.157:8000/api'; // Replace with your computer's IP



export interface Question {
    id: number;
    question: string;
    options: string[];
    correctAnswer: string;
    correctAnswerLetter: string;
    ageGroup: 'all' | 'child' | 'teen' | 'adult';
    difficulty: 'easy' | 'medium' | 'hard';
    category: string;
}

export interface QuizSession {
    session_id: string;
    user_name: string;
    user_age: number;
    total_questions: number;
    correct_answers: number;
    score: number;
    completed: boolean;
}

export interface AnswerResult {
    is_correct: boolean;
    selected_option: string;
    selected_option_text: string;
    correct_answer: string;
    correct_answer_text: string;
}

class QuizApi {
    private baseUrl: string;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    async getQuestionsByAge(age: number): Promise<Question[]> {
        try {
            const response = await fetch(`${this.baseUrl}/questions/age/${age}/`);
            const data = await response.json();

            if (data.success && data.questions) {
                return data.questions;
            } else {
                throw new Error(data.error || 'Failed to fetch questions');
            }
        } catch (error) {
            console.error('Error fetching questions:', error);
            throw error;
        }
    }

    async createQuizSession(userName: string, userAge: number, totalQuestions: number = 5): Promise<string> {
        try {
            const response = await fetch(`${this.baseUrl}/quizzes/create/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_name: userName,
                    user_age: userAge,
                    total_questions: totalQuestions,
                }),
            });

            const data = await response.json();

            if (data.success) {
                return data.session_id;
            } else {
                throw new Error(data.error || 'Failed to create quiz session');
            }
        } catch (error) {
            console.error('Error creating quiz session:', error);
            throw error;
        }
    }

    async submitAnswer(sessionId: string, questionId: number, selectedOptionText: string): Promise<AnswerResult> {
        try {
            const response = await fetch(`${this.baseUrl}/quizzes/submit-answer/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    session_id: sessionId,
                    question_id: questionId,
                    selected_option: selectedOptionText, // Send the full text
                }),
            });

            const data = await response.json();

            if (data.success) {
                return {
                    is_correct: data.is_correct,
                    selected_option: data.selected_option,
                    selected_option_text: data.selected_option_text,
                    correct_answer: data.correct_answer,
                    correct_answer_text: data.correct_answer_text,
                };
            } else {
                throw new Error(data.error || 'Failed to submit answer');
            }
        } catch (error) {
            console.error('Error submitting answer:', error);
            throw error;
        }
    }

    async completeQuiz(sessionId: string): Promise<QuizSession & { results: any[] }> {
        try {
            const response = await fetch(`${this.baseUrl}/quizzes/complete/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    session_id: sessionId,
                }),
            });

            const data = await response.json();

            if (data.success) {
                return {
                    session_id: data.session_id,
                    user_name: data.user_name,
                    user_age: data.user_age,
                    total_questions: data.total_questions,
                    correct_answers: data.correct_answers,
                    score: data.score,
                    completed: true,
                    results: data.results || []
                };
            } else {
                throw new Error(data.error || 'Failed to complete quiz');
            }
        } catch (error) {
            console.error('Error completing quiz:', error);
            throw error;
        }
    }

    async getQuizResults(sessionId: string): Promise<any> {
        try {
            const response = await fetch(`${this.baseUrl}/quizzes/results/${sessionId}/`);
            const data = await response.json();

            if (data.success) {
                return data.quiz || data;
            } else {
                throw new Error(data.error || 'Failed to get quiz results');
            }
        } catch (error) {
            console.error('Error getting quiz results:', error);
            throw error;
        }
    }
}

export default new QuizApi();