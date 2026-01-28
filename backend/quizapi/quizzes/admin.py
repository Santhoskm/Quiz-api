from django.contrib import admin
from .models import QuizSession, UserAnswer

# Simple inline for UserAnswer
class UserAnswerInline(admin.TabularInline):
    model = UserAnswer
    extra = 0
    readonly_fields = ['answered_at']
    fields = ['question', 'selected_option', 'is_correct', 'answered_at']
    can_delete = False
    show_change_link = True
    
    def has_add_permission(self, request, obj=None):
        return False

# Simple QuizSession admin
class QuizSessionAdmin(admin.ModelAdmin):
    list_display = ['id', 'session_id', 'user_name', 'user_age', 'score', 'completed', 'created_at']
    list_filter = ['completed', 'created_at']
    search_fields = ['session_id', 'user_name']
    readonly_fields = ['session_id', 'created_at', 'completed_at']
    inlines = [UserAnswerInline]
    
    def get_readonly_fields(self, request, obj=None):
        # Make all fields readonly when viewing
        if obj:
            return ['session_id', 'user_name', 'user_age', 'total_questions', 
                   'correct_answers', 'score', 'completed', 'created_at', 'completed_at']
        return ['session_id', 'created_at', 'completed_at']

# Simple UserAnswer admin
class UserAnswerAdmin(admin.ModelAdmin):
    list_display = ['id', 'quiz_session_id', 'question_id', 'selected_option', 'is_correct', 'answered_at']
    list_filter = ['is_correct', 'answered_at']
    search_fields = ['quiz_session__session_id', 'question__question_text']
    readonly_fields = ['quiz_session', 'question', 'selected_option', 'is_correct', 'answered_at']
    
    def quiz_session_id(self, obj):
        return obj.quiz_session.session_id[:10] + '...' if obj.quiz_session else 'N/A'
    quiz_session_id.short_description = 'Session ID'
    
    def question_id(self, obj):
        return obj.question.id if obj.question else 'N/A'
    question_id.short_description = 'Question ID'
    
    def has_add_permission(self, request):
        return False
    
    def has_change_permission(self, request, obj=None):
        return False

# Register models
admin.site.register(QuizSession, QuizSessionAdmin)
admin.site.register(UserAnswer, UserAnswerAdmin)