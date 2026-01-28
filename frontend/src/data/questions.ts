export interface Question {
    id: number;
    question: string;
    options: string[];
    correctAnswer: string;
    ageGroup: 'all' | 'child' | 'teen' | 'adult';
    difficulty: 'easy' | 'medium' | 'hard';
}

export const questions: Question[] = [
    // Questions for all ages
    {
        id: 1,
        question: "What is the capital of France?",
        options: ["London", "Berlin", "Paris", "Madrid"],
        correctAnswer: "Paris",
        ageGroup: "all",
        difficulty: "easy"
    },
    {
        id: 2,
        question: "Which planet is known as the Red Planet?",
        options: ["Earth", "Mars", "Jupiter", "Venus"],
        correctAnswer: "Mars",
        ageGroup: "all",
        difficulty: "easy"
    },

    // Questions for children (5-12)
    {
        id: 3,
        question: "What do bees make?",
        options: ["Bread", "Honey", "Milk", "Cheese"],
        correctAnswer: "Honey",
        ageGroup: "child",
        difficulty: "easy"
    },
    {
        id: 4,
        question: "How many legs does a spider have?",
        options: ["6", "8", "10", "12"],
        correctAnswer: "8",
        ageGroup: "child",
        difficulty: "easy"
    },

    // Questions for teens (13-19)
    {
        id: 5,
        question: "What is the chemical symbol for gold?",
        options: ["Go", "Gd", "Au", "Ag"],
        correctAnswer: "Au",
        ageGroup: "teen",
        difficulty: "medium"
    },
    {
        id: 6,
        question: "Who wrote 'Romeo and Juliet'?",
        options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
        correctAnswer: "William Shakespeare",
        ageGroup: "teen",
        difficulty: "medium"
    },

    // Questions for adults (20+)
    {
        id: 7,
        question: "What is the largest ocean on Earth?",
        options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
        correctAnswer: "Pacific Ocean",
        ageGroup: "adult",
        difficulty: "medium"
    },
    {
        id: 8,
        question: "In which year did World War II end?",
        options: ["1943", "1944", "1945", "1946"],
        correctAnswer: "1945",
        ageGroup: "adult",
        difficulty: "hard"
    },
    {
        id: 9,
        question: "What is the square root of 144?",
        options: ["10", "11", "12", "13"],
        correctAnswer: "12",
        ageGroup: "all",
        difficulty: "medium"
    },
    {
        id: 10,
        question: "Which element has the atomic number 1?",
        options: ["Helium", "Hydrogen", "Oxygen", "Carbon"],
        correctAnswer: "Hydrogen",
        ageGroup: "teen",
        difficulty: "medium"
    }
];

export const getQuestionsForAge = (age: number): Question[] => {
    let filteredQuestions: Question[] = [];

    if (age <= 12) {
        filteredQuestions = questions.filter(q =>
            q.ageGroup === 'all' || q.ageGroup === 'child'
        );
    } else if (age <= 19) {
        filteredQuestions = questions.filter(q =>
            q.ageGroup === 'all' || q.ageGroup === 'teen'
        );
    } else {
        filteredQuestions = questions.filter(q =>
            q.ageGroup === 'all' || q.ageGroup === 'adult'
        );
    }

    // Shuffle the questions
    const shuffled = [...filteredQuestions].sort(() => Math.random() - 0.5);

    // Return only 5 questions
    return shuffled.slice(0, 5);
};