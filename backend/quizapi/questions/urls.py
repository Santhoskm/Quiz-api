from django.urls import path
from . import views

urlpatterns = [
    path('', views.QuestionListView.as_view(), name='question-list'),
    path('create/', views.QuestionCreateView.as_view(), name='question-create'),
    path('<int:pk>/', views.QuestionDetailView.as_view(), name='question-detail'),
    path('age/<int:age>/', views.GetQuestionsByAgeView.as_view(), name='questions-by-age'),
    path('random/', views.GetRandomQuestionsView.as_view(), name='random-questions'),
]