from django.contrib import admin
from .models import Question

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['id', 'question_text_short', 'age_group', 'difficulty', 'category', 'created_at']
    list_filter = ['age_group', 'difficulty', 'category', 'created_at']
    search_fields = ['question_text', 'option_a', 'option_b', 'option_c', 'option_d']
    readonly_fields = ['created_at', 'updated_at']
    
    def question_text_short(self, obj):
        return obj.question_text[:50] + '...' if len(obj.question_text) > 50 else obj.question_text
    question_text_short.short_description = 'Question'
