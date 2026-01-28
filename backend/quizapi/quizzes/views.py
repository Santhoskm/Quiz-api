from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
import uuid
from datetime import datetime
from .models import QuizSession, UserAnswer
from questions.models import Question
from .serializers import (
    QuizSessionSerializer, CreateQuizSerializer,
    SubmitAnswerSerializer, QuizResultSerializer
)

class CreateQuizView(APIView):
    def post(self, request):
        serializer = CreateQuizSerializer(data=request.data)
        if serializer.is_valid():
            # Create unique session ID
            session_id = str(uuid.uuid4())
            
            # Create quiz session
            quiz_session = QuizSession.objects.create(
                session_id=session_id,
                user_name=serializer.validated_data['user_name'],
                user_age=serializer.validated_data['user_age'],
                total_questions=serializer.validated_data.get('total_questions', 5)
            )
            
            return Response({
                'success': True,
                'message': 'Quiz session created successfully',
                'session_id': session_id,
                'user_name': quiz_session.user_name,
                'user_age': quiz_session.user_age,
                'total_questions': quiz_session.total_questions
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class SubmitAnswerView(APIView):
    def post(self, request):
        print("=== DJANGO DEBUG START ===")
        print("Raw request data:", request.data)
        
        serializer = SubmitAnswerSerializer(data=request.data)
        is_valid = serializer.is_valid()
        print("Serializer valid:", is_valid)
        if not is_valid:
            print("Serializer errors:", serializer.errors)
        
        if serializer.is_valid():
            session_id = serializer.validated_data['session_id']
            question_id = serializer.validated_data['question_id']
            selected_option_text = serializer.validated_data['selected_option']
            
            print(f"📥 Received: session_id={session_id}, question_id={question_id}")
            print(f"📥 Selected option: '{selected_option_text}'")
            print(f"📥 Type of selected: {type(selected_option_text)}")
            
            # Convert to string
            selected_option_text = str(selected_option_text).strip()
            print(f"🔧 After str().strip(): '{selected_option_text}'")
            
            # Get quiz session
            quiz_session = get_object_or_404(QuizSession, session_id=session_id)
            
            # Get question
            question = get_object_or_404(Question, id=question_id)
            
            print(f"❓ Question: {question.question_text}")
            print(f"📝 Option A: '{question.option_a}' (type: {type(question.option_a)})")
            print(f"📝 Option B: '{question.option_b}' (type: {type(question.option_b)})")
            print(f"📝 Option C: '{question.option_c}' (type: {type(question.option_c)})")
            print(f"📝 Option D: '{question.option_d}' (type: {type(question.option_d)})")
            
            # Get all valid options as strings
            valid_options = [
                str(question.option_a).strip(),
                str(question.option_b).strip(), 
                str(question.option_c).strip(),
                str(question.option_d).strip()
            ]
            
            print(f"✅ Valid options: {valid_options}")
            
            # Check if selected option is valid
            if selected_option_text in valid_options:
                print("🎯 Exact match found!")
                stored_text = selected_option_text
            else:
                # Try case-insensitive comparison
                selected_lower = selected_option_text.lower()
                valid_lower = [opt.lower() for opt in valid_options]
                
                print(f"🔍 Trying case-insensitive: '{selected_lower}' in {valid_lower}")
                
                if selected_lower in valid_lower:
                    idx = valid_lower.index(selected_lower)
                    stored_text = valid_options[idx]
                    print(f"🎯 Case-insensitive match found: '{stored_text}'")
                else:
                    print("❌ NO MATCH FOUND!")
                    print(f"Looking for: '{selected_option_text}'")
                    print(f"In options: {valid_options}")
                    
                    return Response({
                        'success': False,
                        'error': f'Invalid option selected.',
                        'debug_info': {
                            'received': selected_option_text,
                            'received_type': str(type(selected_option_text)),
                            'valid_options': valid_options,
                            'question_id': question_id,
                            'selected_lower': selected_lower,
                            'valid_lower': valid_lower
                        }
                    }, status=status.HTTP_400_BAD_REQUEST)
            
            # Determine the correct option text
            correct_option_text = ""
            if question.correct_answer == 'A':
                correct_option_text = str(question.option_a).strip()
            elif question.correct_answer == 'B':
                correct_option_text = str(question.option_b).strip()
            elif question.correct_answer == 'C':
                correct_option_text = str(question.option_c).strip()
            elif question.correct_answer == 'D':
                correct_option_text = str(question.option_d).strip()
            
            # Check if the selected option is correct
            is_correct = (stored_text.lower() == correct_option_text.lower())
            
            print(f"✓ Correct answer: '{correct_option_text}'")
            print(f"✓ Is correct: {is_correct}")
            
            # Check if answer already exists for this question in this session
            existing_answer = UserAnswer.objects.filter(
                quiz_session=quiz_session,
                question=question
            ).first()
            
            if existing_answer:
                # Get previous correctness for comparison
                previous_is_correct = existing_answer.is_correct
                
                # Update existing answer with new selection
                existing_answer.selected_option = stored_text
                existing_answer.is_correct = is_correct
                existing_answer.save()
                
                print(f"📝 Updated existing answer (was correct: {previous_is_correct})")
                
                # Update correct answers count if correctness changed
                if is_correct and not previous_is_correct:
                    quiz_session.correct_answers += 1
                    print("➕ Added to correct answers")
                elif not is_correct and previous_is_correct:
                    quiz_session.correct_answers = max(0, quiz_session.correct_answers - 1)
                    print("➖ Removed from correct answers")
            else:
                # Create new answer record
                UserAnswer.objects.create(
                    quiz_session=quiz_session,
                    question=question,
                    selected_option=stored_text,
                    is_correct=is_correct
                )
                
                print("📝 Created new answer")
                
                # Update correct answers count if answer is correct
                if is_correct:
                    quiz_session.correct_answers += 1
                    print("➕ Added to correct answers")
            
            # Update total questions count if this is a new answer
            total_answers = quiz_session.answers.count()
            if total_answers > quiz_session.total_questions:
                quiz_session.total_questions = total_answers
            
            # Recalculate score and save quiz session
            quiz_session.save()
            
            print(f"📊 Score: {quiz_session.score}%")
            print(f"📊 Correct: {quiz_session.correct_answers}/{quiz_session.total_questions}")
            print("=== DJANGO DEBUG END ===")
            
            return Response({
                'success': True,
                'message': 'Answer submitted successfully',
                'is_correct': is_correct,
                'selected_option': stored_text,
                'correct_answer': correct_option_text,
                'correct_answer_letter': question.correct_answer,
                'score': quiz_session.score,
                'correct_answers': quiz_session.correct_answers,
                'total_questions': quiz_session.total_questions
            })
        
        print("=== DJANGO DEBUG END (ERROR) ===")
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CompleteQuizView(APIView):
    def post(self, request):
        serializer = QuizResultSerializer(data=request.data)
        if serializer.is_valid():
            session_id = serializer.validated_data['session_id']
            
            # Get quiz session
            quiz_session = get_object_or_404(QuizSession, session_id=session_id)
            
            # Calculate total questions from actual answers
            total_answers = quiz_session.answers.count()
            if total_answers > 0:
                quiz_session.total_questions = total_answers
            
            # Mark as completed and recalculate score
            quiz_session.completed = True
            quiz_session.calculate_score()
            quiz_session.save()
            
            # Get all answers with detailed information
            answers = quiz_session.answers.all()
            
            # Prepare detailed results
            results = []
            for answer in answers:
                question = answer.question
                
                # Get correct option text
                correct_text = ""
                if question.correct_answer == 'A':
                    correct_text = str(question.option_a).strip()
                elif question.correct_answer == 'B':
                    correct_text = str(question.option_b).strip()
                elif question.correct_answer == 'C':
                    correct_text = str(question.option_c).strip()
                elif question.correct_answer == 'D':
                    correct_text = str(question.option_d).strip()
                
                results.append({
                    'question_id': question.id,
                    'question_text': question.question_text,
                    'selected_option': answer.selected_option,
                    'correct_answer': correct_text,
                    'correct_answer_letter': question.correct_answer,
                    'is_correct': answer.is_correct,
                    'explanation': question.explanation or ''
                })
            
            return Response({
                'success': True,
                'message': 'Quiz completed successfully',
                'session_id': session_id,
                'user_name': quiz_session.user_name,
                'user_age': quiz_session.user_age,
                'total_questions': quiz_session.total_questions,
                'correct_answers': quiz_session.correct_answers,
                'score': quiz_session.score,
                'completed_at': quiz_session.completed_at,
                'results': results
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class QuizResultView(APIView):
    def get(self, request, session_id):
        quiz_session = get_object_or_404(QuizSession, session_id=session_id)
        
        # Calculate score if not completed
        if not quiz_session.completed:
            total_answers = quiz_session.answers.count()
            if total_answers > 0:
                quiz_session.total_questions = total_answers
            quiz_session.calculate_score()
            quiz_session.save()
        
        serializer = QuizSessionSerializer(quiz_session)
        
        return Response({
            'success': True,
            'quiz': serializer.data
        })

class QuizSessionListView(generics.ListAPIView):
    queryset = QuizSession.objects.all()
    serializer_class = QuizSessionSerializer
    ordering = ['-created_at']