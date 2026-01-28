import quizApi, { Question } from '../services/api';
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    Platform,
} from 'react-native';
import QuestionCard from '../components/QuestionCard';

interface QuizScreenProps {
    route: any;
    navigation: any;
}

interface Answer {
    questionId: number;
    selectedOption: string;
    selectedOptionLetter: string;
    correctAnswer: string;
    correctAnswerLetter: string;
    isCorrect: boolean;
}

const QuizScreen: React.FC<QuizScreenProps> = ({ route, navigation }) => {
    const { userName, userAge } = route.params;
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Answer[]>([]);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [timeLeft, setTimeLeft] = useState(30);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const apiQuestions = await quizApi.getQuestionsByAge(userAge);
                setQuestions(apiQuestions);

                const sessionId = await quizApi.createQuizSession(userName, userAge, 5);
                setSessionId(sessionId);
            } catch (error) {
                console.error('Error fetching questions:', error);
                Alert.alert('Error', 'Failed to load questions. Please try again.');
            }
        };

        fetchQuestions();
    }, [userAge, userName]);

    useEffect(() => {
        if (!quizCompleted && questions.length > 0) {
            if (timeLeft > 0) {
                const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
                return () => clearTimeout(timer);
            } else {
                handleNextQuestion();
            }
        }
    }, [timeLeft, quizCompleted, questions.length]);

    const handleSelectOption = (option: string) => {
        setSelectedOption(option);
    };

    const getOptionText = (question: Question, optionLetter: string): string => {
        const index = optionLetter.charCodeAt(0) - 'A'.charCodeAt(0);
        return question.options[index] || '';
    };

    const getOptionLetter = (question: Question, optionText: string): string => {
        const index = question.options.indexOf(optionText);
        return index >= 0 ? String.fromCharCode('A'.charCodeAt(0) + index) : '';
    };

    const handleNextQuestion = async () => {
        if (questions.length === 0 || !sessionId) return;

        const currentQuestion = questions[currentQuestionIndex];

        // =========== DEBUG CODE ===========
        console.log('=== REACT NATIVE DEBUG START ===');
        console.log('Question ID:', currentQuestion.id);
        console.log('Question:', currentQuestion.question);
        console.log('Selected option LETTER:', selectedOption); // This is A/B/C/D
        console.log('Type of selected option:', typeof selectedOption);
        console.log('Question options:', currentQuestion.options);
        console.log('Correct answer text:', currentQuestion.correctAnswer);
        console.log('Correct answer letter:', currentQuestion.correctAnswerLetter);
        console.log('=== REACT NATIVE DEBUG END ===');
        // =========== END DEBUG ===========

        // Convert letter to text before sending
        let optionTextToSend = '';
        if (selectedOption) {
            // Convert letter (A/B/C/D) to text (Paris/London/etc)
            const letterIndex = selectedOption.charCodeAt(0) - 'A'.charCodeAt(0);
            optionTextToSend = currentQuestion.options[letterIndex] || '';

            console.log('Converting letter to text:');
            console.log('Letter:', selectedOption);
            console.log('Converted to text:', optionTextToSend);
        }

        // Submit answer to API with TEXT (not letter)
        if (optionTextToSend && sessionId) {
            try {
                console.log('Sending to API:', {
                    session_id: sessionId,
                    question_id: currentQuestion.id,
                    selected_option: optionTextToSend // Send TEXT
                });

                const result = await quizApi.submitAnswer(
                    sessionId,
                    currentQuestion.id,
                    optionTextToSend // Send TEXT like "Paris"
                );

                console.log('API Response:', result);

            } catch (error: any) {
                console.error('Full error:', error);
                console.error('Error message:', error.message);
                console.error('Error stack:', error.stack);
            }
        } else if (sessionId) {
            // Submit empty answer if skipped
            try {
                await quizApi.submitAnswer(
                    sessionId,
                    currentQuestion.id,
                    '' // Empty string for skipped
                );
            } catch (error) {
                console.error('Error submitting skipped answer:', error);
            }
        }

        // Determine correct answer - handle both formats
        let correctAnswerLetter: string;
        let correctAnswerText: string;

        // If correctAnswer is already a letter (A,B,C,D)
        if (/^[A-D]$/.test(currentQuestion.correctAnswer)) {
            correctAnswerLetter = currentQuestion.correctAnswer;
            const letterIndex = correctAnswerLetter.charCodeAt(0) - 'A'.charCodeAt(0);
            correctAnswerText = currentQuestion.options[letterIndex] || '';
        } else {
            // If correctAnswer is full text, find the corresponding letter
            correctAnswerText = currentQuestion.correctAnswer;
            const correctIndex = currentQuestion.options.indexOf(correctAnswerText);
            correctAnswerLetter = correctIndex >= 0
                ? String.fromCharCode('A'.charCodeAt(0) + correctIndex)
                : '';
        }

        // Save answer locally
        const selectedOptionText = selectedOption
            ? getOptionText(currentQuestion, selectedOption)
            : '';

        const answer: Answer = {
            questionId: currentQuestion.id,
            selectedOption: selectedOptionText,
            selectedOptionLetter: selectedOption || '',
            correctAnswer: correctAnswerText,
            correctAnswerLetter: correctAnswerLetter,
            isCorrect: selectedOption === correctAnswerLetter,
        };

        setAnswers([...answers, answer]);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
            setSelectedOption(null);
            setTimeLeft(30);
        } else {
            setQuizCompleted(true);

            const correctAnswers = answers.filter(a => a.isCorrect).length +
                (selectedOption === correctAnswerLetter ? 1 : 0);

            // Complete the quiz on backend
            try {
                const finalResult = await quizApi.completeQuiz(sessionId);

                setTimeout(() => {
                    navigation.navigate('Results', {
                        userName,
                        userAge,
                        totalQuestions: finalResult.total_questions || questions.length,
                        correctAnswers: finalResult.correct_answers || correctAnswers,
                        score: finalResult.score || ((correctAnswers / questions.length) * 100),
                        answers: [...answers, answer],
                        sessionId,
                        results: finalResult.results || []
                    });
                }, 1000);

            } catch (error) {
                console.error('Error completing quiz:', error);
                // Fallback to local data if API fails
                setTimeout(() => {
                    navigation.navigate('Results', {
                        userName,
                        userAge,
                        totalQuestions: questions.length,
                        correctAnswers: correctAnswers,
                        score: (correctAnswers / questions.length) * 100,
                        answers: [...answers, answer],
                        sessionId,
                    });
                }, 1000);
            }
        }
    };

    const handleSkipQuestion = async () => {
        const currentQuestion = questions[currentQuestionIndex];

        if (sessionId) {
            try {
                await quizApi.submitAnswer(
                    sessionId,
                    currentQuestion.id,
                    '' // Empty string for skipped question
                );
            } catch (error) {
                console.error('Error submitting skipped answer:', error);
            }
        }

        // Determine correct answer for skipped question
        let correctAnswerLetter: string;
        let correctAnswerText: string;

        if (/^[A-D]$/.test(currentQuestion.correctAnswer)) {
            correctAnswerLetter = currentQuestion.correctAnswer;
            const letterIndex = correctAnswerLetter.charCodeAt(0) - 'A'.charCodeAt(0);
            correctAnswerText = currentQuestion.options[letterIndex] || '';
        } else {
            correctAnswerText = currentQuestion.correctAnswer;
            const correctIndex = currentQuestion.options.indexOf(correctAnswerText);
            correctAnswerLetter = correctIndex >= 0
                ? String.fromCharCode('A'.charCodeAt(0) + correctIndex)
                : '';
        }

        const answer: Answer = {
            questionId: currentQuestion.id,
            selectedOption: '',
            selectedOptionLetter: '',
            correctAnswer: correctAnswerText,
            correctAnswerLetter: correctAnswerLetter,
            isCorrect: false,
        };

        setAnswers([...answers, answer]);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
            setSelectedOption(null);
            setTimeLeft(30);
        } else {
            handleNextQuestion(); // Let handleNextQuestion handle completion
        }
    };

    if (questions.length === 0) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading questions...</Text>
            </View>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

    return (
        <View style={[styles.container, Platform.OS === 'android' && styles.androidPadding]}>
            <View style={styles.header}>
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{userName}</Text>
                    <Text style={styles.userAge}>Age: {userAge}</Text>
                </View>

                <View style={styles.timerContainer}>
                    <Text style={styles.timer}>⏱️ {timeLeft}s</Text>
                </View>
            </View>

            <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                    <View
                        style={[styles.progressFill, { width: `${progress}%` }]}
                    />
                </View>
                <Text style={styles.progressText}>
                    {currentQuestionIndex + 1}/{questions.length}
                </Text>
            </View>

            <View style={styles.questionContainer}>
                <QuestionCard
                    question={currentQuestion.question}
                    options={currentQuestion.options}
                    selectedOption={selectedOption}
                    onSelectOption={handleSelectOption}
                    questionNumber={currentQuestionIndex + 1}
                    totalQuestions={questions.length}
                />
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.skipButton}
                    onPress={handleSkipQuestion}
                >
                    <Text style={styles.skipButtonText}>Skip Question</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.nextButton,
                        (!selectedOption && !quizCompleted) && styles.nextButtonDisabled,
                    ]}
                    onPress={handleNextQuestion}
                    disabled={!selectedOption && !quizCompleted}
                >
                    <Text style={styles.nextButtonText}>
                        {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                    </Text>
                </TouchableOpacity>
            </View>

            {quizCompleted && (
                <View style={styles.completedOverlay}>
                    <Text style={styles.completedText}>Quiz Completed! 🎉</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    androidPadding: {
        paddingTop: 25,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        fontSize: 18,
        color: '#666',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        backgroundColor: 'white',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginRight: 15,
    },
    userAge: {
        fontSize: 16,
        color: '#666',
    },
    timerContainer: {
        backgroundColor: '#FF6B6B',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
    },
    timer: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    progressContainer: {
        padding: 20,
        paddingBottom: 10,
    },
    progressBar: {
        height: 8,
        backgroundColor: '#e0e0e0',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 10,
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#4A90E2',
        borderRadius: 4,
    },
    progressText: {
        textAlign: 'center',
        color: '#666',
        fontSize: 14,
    },
    questionContainer: {
        flex: 1,
        padding: 20,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 20,
        paddingTop: 0,
    },
    skipButton: {
        flex: 1,
        padding: 16,
        borderWidth: 2,
        borderColor: '#ddd',
        borderRadius: 12,
        alignItems: 'center',
        marginRight: 10,
    },
    skipButtonText: {
        color: '#666',
        fontSize: 16,
        fontWeight: '600',
    },
    nextButton: {
        flex: 2,
        padding: 16,
        backgroundColor: '#4A90E2',
        borderRadius: 12,
        alignItems: 'center',
        marginLeft: 10,
    },
    nextButtonDisabled: {
        backgroundColor: '#a0c8f0',
    },
    nextButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    completedOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    completedText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#4A90E2',
    },
});

export default QuizScreen;