from django.db import models

class Question(models.Model):
    AGE_GROUP_CHOICES = [
        ('all', 'All Ages'),
        ('child', 'Child (5-12)'),
        ('teen', 'Teen (13-19)'),
        ('adult', 'Adult (20+)'),
    ]
    
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]
    
    CATEGORY_CHOICES = [
        ('general', 'General Knowledge'),
        ('science', 'Science'),
        ('history', 'History'),
        ('geography', 'Geography'),
        ('math', 'Mathematics'),
        ('entertainment', 'Entertainment'),
    ]
    
    question_text = models.TextField()
    option_a = models.CharField(max_length=200)
    option_b = models.CharField(max_length=200)
    option_c = models.CharField(max_length=200)
    option_d = models.CharField(max_length=200)
    correct_answer = models.CharField(max_length=1, choices=[
        ('A', 'Option A'),
        ('B', 'Option B'),
        ('C', 'Option C'),
        ('D', 'Option D'),
    ])
    age_group = models.CharField(max_length=10, choices=AGE_GROUP_CHOICES, default='all')
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES, default='medium')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='general')
    explanation = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.id}: {self.question_text[:50]}..."
    
    @property
    def options(self):
        return {
            'A': self.option_a,
            'B': self.option_b,
            'C': self.option_c,
            'D': self.option_d,
        }
    
    def get_option_letter(self, option_text):
        """Get the option letter (A/B/C/D) for a given option text"""
        option_text = option_text.strip()
        if option_text == self.option_a:
            return 'A'
        elif option_text == self.option_b:
            return 'B'
        elif option_text == self.option_c:
            return 'C'
        elif option_text == self.option_d:
            return 'D'
        return None
    
    class Meta:
        ordering = ['-created_at']