from rest_framework import serializers
from .models import Question

class QuestionSerializer(serializers.ModelSerializer):
    options = serializers.SerializerMethodField()
    
    class Meta:
        model = Question
        fields = [
            'id',
            'question_text',
            'options',
            'correct_answer',
            'age_group',
            'difficulty',
            'category',
            'explanation',
            'created_at'
        ]
    
    def get_options(self, obj):
        return obj.options

class QuestionListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'question_text', 'age_group', 'difficulty', 'category']

class QuestionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = '__all__'
        
    def validate_correct_answer(self, value):
        value = value.upper()
        if value not in ['A', 'B', 'C', 'D']:
            raise serializers.ValidationError('Correct answer must be A, B, C, or D')
        return value