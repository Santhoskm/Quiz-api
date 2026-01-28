import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Platform,
} from 'react-native';

interface Answer {
    questionId: number;
    selectedOption: string;
    selectedOptionLetter: string;
    correctAnswer: string;
    correctAnswerLetter: string;
    isCorrect: boolean;
}

interface ResultsScreenProps {
    route: any;
    navigation: any;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ route, navigation }) => {
    const { userName, userAge, totalQuestions, correctAnswers, answers } = route.params;

    const score = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

    const getPerformanceMessage = () => {
        if (score >= 80) return 'Excellent! 🎉';
        if (score >= 60) return 'Good job! 👍';
        if (score >= 40) return 'Not bad! 😊';
        return 'Keep practicing! 💪';
    };

    const handleRestartQuiz = () => {
        navigation.navigate('UserInfo');
    };

    return (
        <View style={[styles.container, Platform.OS === 'android' && styles.androidPadding]}>
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <View style={styles.header}>
                    <Text style={styles.title}>Quiz Results</Text>
                    <Text style={styles.subtitle}>Congratulations, {userName}! 🎯</Text>
                </View>

                <View style={styles.scoreCard}>
                    <Text style={styles.scoreTitle}>Your Score</Text>
                    <View style={styles.scoreCircle}>
                        <Text style={styles.scorePercent}>{score.toFixed(0)}%</Text>
                    </View>
                    <Text style={styles.scoreDetails}>
                        {correctAnswers} out of {totalQuestions} correct
                    </Text>
                    <Text style={styles.performanceMessage}>{getPerformanceMessage()}</Text>
                </View>

                <View style={styles.detailsCard}>
                    <Text style={styles.detailsTitle}>Detailed Results</Text>

                    {answers.map((answer: Answer, index: number) => (
                        <View key={index} style={styles.questionResult}>
                            <View style={styles.questionHeader}>
                                <Text style={styles.questionNumber}>Q{index + 1}</Text>
                                <View style={[
                                    styles.statusIndicator,
                                    answer.isCorrect ? styles.correctIndicator : styles.incorrectIndicator
                                ]}>
                                    <Text style={styles.statusText}>
                                        {answer.isCorrect ? '✓' : '✗'}
                                    </Text>
                                </View>
                            </View>

                            <Text style={styles.answerText}>
                                Your answer: {answer.selectedOptionLetter ? `${answer.selectedOptionLetter}. ${answer.selectedOption}` : 'Skipped'}
                            </Text>
                            <Text style={styles.correctAnswerText}>
                                Correct answer: {answer.correctAnswerLetter ? `${answer.correctAnswerLetter}. ${answer.correctAnswer}` : answer.correctAnswer}
                            </Text>
                        </View>
                    ))}
                </View>

                <TouchableOpacity
                    style={styles.restartButton}
                    onPress={handleRestartQuiz}
                >
                    <Text style={styles.restartButtonText}>Start New Quiz</Text>
                </TouchableOpacity>
            </ScrollView>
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
    scrollContainer: {
        padding: 20,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 18,
        color: '#666',
    },
    scoreCard: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        marginBottom: 30,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    scoreTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#333',
        marginBottom: 20,
    },
    scoreCircle: {
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: '#4A90E2',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    scorePercent: {
        fontSize: 42,
        fontWeight: 'bold',
        color: 'white',
    },
    scoreDetails: {
        fontSize: 18,
        color: '#666',
        marginBottom: 10,
    },
    performanceMessage: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#4A90E2',
        marginTop: 10,
    },
    detailsCard: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 25,
        marginBottom: 30,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    detailsTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#333',
        marginBottom: 20,
    },
    questionResult: {
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        paddingVertical: 15,
    },
    questionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    questionNumber: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    statusIndicator: {
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    correctIndicator: {
        backgroundColor: '#4CAF50',
    },
    incorrectIndicator: {
        backgroundColor: '#FF6B6B',
    },
    statusText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    answerText: {
        fontSize: 15,
        color: '#666',
        marginBottom: 5,
    },
    correctAnswerText: {
        fontSize: 15,
        color: '#4CAF50',
        fontWeight: '600',
    },
    restartButton: {
        backgroundColor: '#4A90E2',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
    },
    restartButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default ResultsScreen;