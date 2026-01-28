#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'quizapi.settings')
django.setup()

from quizzes.models import QuizSession, UserAnswer

def fix_existing_data():
    print("Fixing existing quiz data...")
    
    # Fix all quiz sessions
    sessions = QuizSession.objects.all()
    for session in sessions:
        print(f"\nProcessing session: {session.session_id[:8]}... - {session.user_name}")
        
        # Recalculate correct answers
        correct_count = 0
        total_answers = 0
        
        for answer in session.answers.all():
            total_answers += 1
            
            # Determine if answer is correct
            if answer.selected_option:
                is_correct = (answer.selected_option == answer.question.correct_answer)
                if answer.is_correct != is_correct:
                    answer.is_correct = is_correct
                    answer.save()
                    print(f"  Fixed answer {answer.id}: {answer.selected_option} -> {answer.question.correct_answer} ({is_correct})")
            
            if answer.is_correct:
                correct_count += 1
        
        # Update session data
        session.correct_answers = correct_count
        if total_answers > 0:
            session.total_questions = total_questions if hasattr(session, 'total_questions_set') else total_answers
        
        session.calculate_score()
        session.save()
        
        print(f"  Score: {session.score}% ({correct_count}/{session.total_questions} correct)")
    
    print("\n✅ Data fix completed!")

if __name__ == '__main__':
    fix_existing_data()
    