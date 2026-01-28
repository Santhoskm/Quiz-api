#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'quizapi.settings')
django.setup()

from quizzes.models import QuizSession, UserAnswer

def cleanup_invalid_data():
    print("Cleaning up invalid data...")
    
    # Remove UserAnswers with no question
    invalid_answers = UserAnswer.objects.filter(question__isnull=True)
    count = invalid_answers.count()
    if count > 0:
        print(f"Removing {count} UserAnswers with no question...")
        invalid_answers.delete()
    
    # Remove UserAnswers with no quiz session
    invalid_answers = UserAnswer.objects.filter(quiz_session__isnull=True)
    count = invalid_answers.count()
    if count > 0:
        print(f"Removing {count} UserAnswers with no quiz session...")
        invalid_answers.delete()
    
    # Fix any remaining issues
    for answer in UserAnswer.objects.all():
        if not answer.question:
            answer.delete()
            print(f"Deleted answer {answer.id} with no question")
        elif not answer.quiz_session:
            answer.delete()
            print(f"Deleted answer {answer.id} with no quiz session")
    
    print("✅ Cleanup completed!")

if __name__ == '__main__':
    cleanup_invalid_data()