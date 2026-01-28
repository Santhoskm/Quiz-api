#!/usr/bin/env python
"""
Reset admin registration to fix 500 errors.
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'quizapi.settings')
django.setup()

from django.contrib import admin
from quizzes.models import QuizSession, UserAnswer

# Unregister if already registered
try:
    admin.site.unregister(QuizSession)
except admin.sites.NotRegistered:
    pass

try:
    admin.site.unregister(UserAnswer)
except admin.sites.NotRegistered:
    pass

print("Admin models unregistered. Now restart your server and check.")