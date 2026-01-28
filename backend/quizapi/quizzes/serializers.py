from rest_framework import serializers
from .models import QuizSession, UserAnswer
from questions.serializers import QuestionSerializer

class UserAnswerSerializer(serializers.ModelSerializer):
    question_details = QuestionSerializer(source='question', read_only=True)
    selected_option_text = serializers.SerializerMethodField()
    correct_answer_text = serializers.SerializerMethodField()
    
    class Meta:
        model = UserAnswer
        fields = [
            'id',
            'question',
            'question_details',
            'selected_option',
            'selected_option_text',
            'is_correct',
            'correct_answer_text',
            'answered_at'
        ]
        read_only_fields = ['is_correct', 'answered_at']
    
    def get_selected_option_text(self, obj):
        if obj.selected_option and hasattr(obj, 'question') and obj.question:
            return obj.question.options.get(obj.selected_option, '')
        return ''
    
    def get_correct_answer_text(self, obj):
        if hasattr(obj, 'question') and obj.question:
            return obj.question.options.get(obj.question.correct_answer, '')
        return ''

class QuizSessionSerializer(serializers.ModelSerializer):
    answers = UserAnswerSerializer(many=True, read_only=True)
    score = serializers.FloatField(min_value=0, max_value=100, read_only=True)
    
    class Meta:
        model = QuizSession
        fields = [
            'id',
            'session_id',
            'user_name',
            'user_age',
            'total_questions',
            'correct_answers',
            'score',
            'completed',
            'created_at',
            'completed_at',
            'answers'
        ]
        read_only_fields = ['id', 'session_id', 'created_at', 'completed_at', 'score', 
                           'correct_answers', 'total_questions']

class CreateQuizSerializer(serializers.Serializer):
    user_name = serializers.CharField(max_length=100, required=True)
    user_age = serializers.IntegerField(min_value=5, max_value=100, required=True)
    total_questions = serializers.IntegerField(min_value=1, max_value=20, default=5, required=False)

class SubmitAnswerSerializer(serializers.Serializer):
    session_id = serializers.CharField(max_length=100, required=True)
    question_id = serializers.IntegerField(min_value=1, required=True)
    selected_option = serializers.CharField(
        max_length=200,  # Increased for option text
        required=True,
        trim_whitespace=True,
        error_messages={
            'blank': 'Please select an option',
            'required': 'Please select an option'
        }
    )

class QuizResultSerializer(serializers.Serializer):
    session_id = serializers.CharField(max_length=100, required=True)