from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.filters import SearchFilter, OrderingFilter
from .models import Question
from .serializers import QuestionSerializer, QuestionListSerializer, QuestionCreateSerializer
import random

class QuestionListView(generics.ListAPIView):
    queryset = Question.objects.all()
    serializer_class = QuestionListSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['question_text']
    ordering_fields = ['created_at', 'difficulty']
    ordering = ['-created_at']

class QuestionDetailView(generics.RetrieveAPIView):
    queryset = Question.objects.all()
    serializer_class = QuestionSerializer

class QuestionCreateView(generics.CreateAPIView):
    queryset = Question.objects.all()
    serializer_class = QuestionCreateSerializer

class GetQuestionsByAgeView(APIView):
    def get(self, request, age):
        try:
            age = int(age)
            
            # Determine age group
            if age <= 12:
                age_group = 'child'
            elif age <= 19:
                age_group = 'teen'
            else:
                age_group = 'adult'
            
            # Get questions for age group and 'all'
            questions = Question.objects.filter(
                age_group__in=[age_group, 'all']
            )
            
            # Randomize and limit to 5 questions
            question_ids = list(questions.values_list('id', flat=True))
            if len(question_ids) >= 5:
                selected_ids = random.sample(question_ids, 5)
                questions = questions.filter(id__in=selected_ids)
            else:
                questions = questions.order_by('?')
            
            serializer = QuestionSerializer(questions, many=True)
            
            # Format response for React Native app
            formatted_questions = []
            for question in serializer.data:
                formatted_questions.append({
                    'id': question['id'],
                    'question': question['question_text'],
                    'options': [question['options']['A'], question['options']['B'], 
                               question['options']['C'], question['options']['D']],
                    'correctAnswer': question['options'][question['correct_answer']],
                    'correctAnswerLetter': question['correct_answer'],
                    'ageGroup': question['age_group'],
                    'difficulty': question['difficulty'],
                    'category': question['category']
                })
            
            return Response({
                'success': True,
                'age': age,
                'age_group': age_group,
                'count': len(formatted_questions),
                'questions': formatted_questions
            })
            
        except ValueError:
            return Response(
                {'error': 'Invalid age format'},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class GetRandomQuestionsView(APIView):
    def get(self, request):
        count = request.query_params.get('count', 5)
        difficulty = request.query_params.get('difficulty', None)
        category = request.query_params.get('category', None)
        
        try:
            count = int(count)
            if count > 20:
                count = 20
        except ValueError:
            count = 5
        
        queryset = Question.objects.all()
        
        if difficulty:
            queryset = queryset.filter(difficulty=difficulty)
        if category:
            queryset = queryset.filter(category=category)
        
        question_ids = list(queryset.values_list('id', flat=True))
        
        if len(question_ids) > count:
            selected_ids = random.sample(question_ids, count)
            questions = queryset.filter(id__in=selected_ids)
        else:
            questions = queryset.order_by('?')[:count]
        
        serializer = QuestionSerializer(questions, many=True)
        
        return Response({
            'success': True,
            'count': len(serializer.data),
            'questions': serializer.data
        })