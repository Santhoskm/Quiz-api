import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';

interface UserInfoScreenProps {
    navigation: any;
}

const UserInfoScreen: React.FC<UserInfoScreenProps> = ({ navigation }) => {
    const [name, setName] = useState('');
    const [age, setAge] = useState('');

    const handleStartQuiz = () => {
        if (!name.trim()) {
            Alert.alert('Error', 'Please enter your name');
            return;
        }

        const ageNumber = parseInt(age);
        if (!age || isNaN(ageNumber) || ageNumber < 5 || ageNumber > 100) {
            Alert.alert('Error', 'Please enter a valid age between 5 and 100');
            return;
        }

        navigation.navigate('Quiz', {
            userName: name.trim(),
            userAge: ageNumber,
        });
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <View style={styles.content}>
                    <Text style={styles.title}>Welcome to QuizApp! 🎯</Text>
                    <Text style={styles.subtitle}>
                        Please enter your details to start the quiz
                    </Text>

                    <View style={styles.formContainer}>
                        <Text style={styles.label}>Your Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your name"
                            value={name}
                            onChangeText={setName}
                            autoCapitalize="words"
                        />

                        <Text style={styles.label}>Your Age</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your age"
                            value={age}
                            onChangeText={setAge}
                            keyboardType="numeric"
                            maxLength={3}
                        />

                        <TouchableOpacity
                            style={styles.startButton}
                            onPress={handleStartQuiz}
                        >
                            <Text style={styles.startButtonText}>Start Quiz</Text>
                        </TouchableOpacity>

                        <Text style={styles.note}>
                            Note: The quiz questions will be tailored based on your age group
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    content: {
        padding: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#333',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        color: '#666',
        marginBottom: 40,
    },
    formContainer: {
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
    label: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
        color: '#333',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        padding: 15,
        fontSize: 16,
        marginBottom: 20,
        backgroundColor: '#f9f9f9',
    },
    startButton: {
        backgroundColor: '#4A90E2',
        borderRadius: 10,
        padding: 18,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 20,
    },
    startButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    note: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        fontStyle: 'italic',
    },
});

export default UserInfoScreen;