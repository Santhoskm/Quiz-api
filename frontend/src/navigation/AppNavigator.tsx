import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import UserInfoScreen from '../screens/UserInfoScreen';
import QuizScreen from '../screens/QuizScreen';
import ResultsScreen from '../screens/ResultsScreen';

export type RootStackParamList = {
    UserInfo: undefined;
    Quiz: {
        userName: string;
        userAge: number;
    };
    Results: {
        userName: string;
        userAge: number;
        totalQuestions: number;
        correctAnswers: number;
        answers: any[];
    };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="UserInfo"
                screenOptions={{
                    headerShown: false,
                }}
            >
                <Stack.Screen name="UserInfo" component={UserInfoScreen} />
                <Stack.Screen name="Quiz" component={QuizScreen} />
                <Stack.Screen name="Results" component={ResultsScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;