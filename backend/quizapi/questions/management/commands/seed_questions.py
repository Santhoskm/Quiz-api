from django.core.management.base import BaseCommand
from questions.models import Question

class Command(BaseCommand):
    help = 'Seed the database with sample questions'
    
    def handle(self, *args, **kwargs):
        questions_data = [
            {
                'question_text': 'What is the capital of France?',
                'option_a': 'London',
                'option_b': 'Berlin',
                'option_c': 'Paris',
                'option_d': 'Madrid',
                'correct_answer': 'C',
                'age_group': 'all',
                'difficulty': 'easy',
                'category': 'geography',
                'explanation': 'Paris has been the capital of France since 508 AD.'
            },
            {
                'question_text': 'Which planet is known as the Red Planet?',
                'option_a': 'Earth',
                'option_b': 'Mars',
                'option_c': 'Jupiter',
                'option_d': 'Venus',
                'correct_answer': 'B',
                'age_group': 'all',
                'difficulty': 'easy',
                'category': 'science',
                'explanation': 'Mars appears red due to iron oxide (rust) on its surface.'
            },
            {
                'question_text': 'What do bees make?',
                'option_a': 'Bread',
                'option_b': 'Honey',
                'option_c': 'Milk',
                'option_d': 'Cheese',
                'correct_answer': 'B',
                'age_group': 'child',
                'difficulty': 'easy',
                'category': 'science',
                'explanation': 'Bees collect nectar from flowers and convert it into honey.'
            },
            {
                'question_text': 'How many legs does a spider have?',
                'option_a': '6',
                'option_b': '8',
                'option_c': '10',
                'option_d': '12',
                'correct_answer': 'B',
                'age_group': 'child',
                'difficulty': 'easy',
                'category': 'science',
                'explanation': 'All spiders have eight legs, which distinguishes them from insects.'
            },
            {
                'question_text': 'What is the chemical symbol for gold?',
                'option_a': 'Go',
                'option_b': 'Gd',
                'option_c': 'Au',
                'option_d': 'Ag',
                'correct_answer': 'C',
                'age_group': 'teen',
                'difficulty': 'medium',
                'category': 'science',
                'explanation': 'Au comes from the Latin word for gold, "aurum".'
            },
            {
                'question_text': 'Who wrote "Romeo and Juliet"?',
                'option_a': 'Charles Dickens',
                'option_b': 'William Shakespeare',
                'option_c': 'Jane Austen',
                'option_d': 'Mark Twain',
                'correct_answer': 'B',
                'age_group': 'teen',
                'difficulty': 'medium',
                'category': 'entertainment',
                'explanation': 'William Shakespeare wrote this tragic love story in the late 16th century.'
            },
            {
                'question_text': 'What is the largest ocean on Earth?',
                'option_a': 'Atlantic Ocean',
                'option_b': 'Indian Ocean',
                'option_c': 'Arctic Ocean',
                'option_d': 'Pacific Ocean',
                'correct_answer': 'D',
                'age_group': 'adult',
                'difficulty': 'medium',
                'category': 'geography',
                'explanation': 'The Pacific Ocean covers about 46% of Earth\'s water surface.'
            },
            {
                'question_text': 'In which year did World War II end?',
                'option_a': '1943',
                'option_b': '1944',
                'option_c': '1945',
                'option_d': '1946',
                'correct_answer': 'C',
                'age_group': 'adult',
                'difficulty': 'hard',
                'category': 'history',
                'explanation': 'World War II ended with the surrender of Japan on September 2, 1945.'
            },
            {
                'question_text': 'What is the square root of 144?',
                'option_a': '10',
                'option_b': '11',
                'option_c': '12',
                'option_d': '13',
                'correct_answer': 'C',
                'age_group': 'all',
                'difficulty': 'medium',
                'category': 'math',
                'explanation': '12 × 12 = 144, so the square root of 144 is 12.'
            },
            {
                'question_text': 'Which element has the atomic number 1?',
                'option_a': 'Helium',
                'option_b': 'Hydrogen',
                'option_c': 'Oxygen',
                'option_d': 'Carbon',
                'correct_answer': 'B',
                'age_group': 'teen',
                'difficulty': 'medium',
                'category': 'science',
                'explanation': 'Hydrogen is the first element in the periodic table with atomic number 1.'
            },
        ]
        
        created_count = 0
        for data in questions_data:
            question, created = Question.objects.get_or_create(
                question_text=data['question_text'],
                defaults=data
            )
            if created:
                created_count += 1
        
        self.stdout.write(self.style.SUCCESS(f'Successfully created {created_count} questions'))