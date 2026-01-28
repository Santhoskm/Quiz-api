import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';

interface QuestionCardProps {
    question: string;
    options: string[];
    selectedOption: string | null; // Now this stores "A", "B", "C", "D"
    onSelectOption: (option: string) => void; // Option will be like "A"
    questionNumber: number;
    totalQuestions: number;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
    question,
    options,
    selectedOption,
    onSelectOption,
    questionNumber,
    totalQuestions,
}) => {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.counter}>
                    Question {questionNumber} of {totalQuestions}
                </Text>
            </View>

            <Text style={styles.question}>{question}</Text>

            <View style={styles.optionsContainer}>
                {options.map((option, index) => {
                    const letter = String.fromCharCode(65 + index); // A, B, C, D
                    const isSelected = selectedOption === letter;

                    return (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.optionButton,
                                isSelected && styles.selectedOption,
                            ]}
                            onPress={() => onSelectOption(letter)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.optionContent}>
                                <View style={[
                                    styles.optionLetterCircle,
                                    isSelected && styles.selectedOptionLetterCircle,
                                ]}>
                                    <Text style={[
                                        styles.optionLetterText,
                                        isSelected && styles.selectedOptionLetterText,
                                    ]}>
                                        {letter}
                                    </Text>
                                </View>
                                <Text
                                    style={[
                                        styles.optionText,
                                        isSelected && styles.selectedOptionText,
                                    ]}
                                >
                                    {option}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 25,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    header: {
        marginBottom: 20,
    },
    counter: {
        fontSize: 16,
        color: '#666',
        fontWeight: '600',
    },
    question: {
        fontSize: 20,
        fontWeight: '600',
        color: '#333',
        marginBottom: 25,
        lineHeight: 28,
    },
    optionsContainer: {
        //gap: 12,
    },
    optionButton: {
        borderWidth: 2,
        borderColor: '#e0e0e0',
        borderRadius: 12,
        padding: 16,
        backgroundColor: '#f9f9f9',
        marginBottom: 12,
    },
    selectedOption: {
        borderColor: '#4A90E2',
        backgroundColor: '#E8F0FE',
    },
    optionContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    optionLetterCircle: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    selectedOptionLetterCircle: {
        backgroundColor: '#4A90E2',
    },
    optionLetterText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#666',
    },
    selectedOptionLetterText: {
        color: 'white',
    },
    optionText: {
        fontSize: 16,
        color: '#333',
        flex: 1,
    },
    selectedOptionText: {
        color: '#4A90E2',
        fontWeight: '600',
    },
});

export default QuestionCard;