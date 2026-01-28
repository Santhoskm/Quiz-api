from django.urls import path
from . import views

urlpatterns = [
    path('create/', views.CreateQuizView.as_view(), name='create-quiz'),
    path('submit-answer/', views.SubmitAnswerView.as_view(), name='submit-answer'),
    path('complete/', views.CompleteQuizView.as_view(), name='complete-quiz'),
    path('results/<str:session_id>/', views.QuizResultView.as_view(), name='quiz-results'),
    path('sessions/', views.QuizSessionListView.as_view(), name='quiz-sessions'),
]