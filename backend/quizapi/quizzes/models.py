from django.db import models
from django.utils import timezone
from questions.models import Question

class QuizSession(models.Model):
    session_id = models.CharField(max_length=100, unique=True)
    user_name = models.CharField(max_length=100)
    user_age = models.IntegerField()
    total_questions = models.IntegerField(default=5)
    correct_answers = models.IntegerField(default=0)
    score = models.FloatField(default=0.0)
    completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return f"{self.user_name} - Score: {self.score}%"
    
    def calculate_score(self):
        """Calculate score percentage"""
        if self.total_questions > 0:
            self.score = round((self.correct_answers / self.total_questions) * 100, 2)
        else:
            self.score = 0.0
        return self.score
    
    def save(self, *args, **kwargs):
        # Calculate score before saving
        self.calculate_score()
        
        # Set completed_at if marked as completed
        if self.completed and not self.completed_at:
            self.completed_at = timezone.now()
        
        super().save(*args, **kwargs)

class UserAnswer(models.Model):
    quiz_session = models.ForeignKey(QuizSession, on_delete=models.CASCADE, related_name='answers')
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    
    # CHANGE THIS: Store TEXT, not just A/B/C/D
    selected_option = models.CharField(max_length=200, blank=True)  # Changed from choices to text field
    
    is_correct = models.BooleanField(default=False)
    answered_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        selected_text = self.selected_option if self.selected_option else 'Not Answered'
        question_id = self.question.id if self.question else 'No Question'
        return f"Q{question_id} - {selected_text} (Correct: {self.is_correct})"
    
    class Meta:
        ordering = ['answered_at']
    
    def save(self, *args, **kwargs):
        # Check if this is an update
        if self.pk:
            try:
                old_instance = UserAnswer.objects.get(pk=self.pk)
                self._previous_is_correct = old_instance.is_correct
            except UserAnswer.DoesNotExist:
                self._previous_is_correct = False
        else:
            self._previous_is_correct = False
        
        super().save(*args, **kwargs)