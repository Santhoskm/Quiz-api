# React Native + Django Full Stack App

## Project Structure
- `/frontend` - React Native mobile application
- `/backend` - Django REST API backend

## Setup Instructions

### Backend Setup
```bash
cd backend
python -m venv venv
# On Windows: venv\Scripts\activate
# On Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

cd frontend
npm install
# For Android
npm run android
# For iOS
npm run ios


API Endpoints
http://localhost:8000/admin - Django Admin

http://localhost:8000/api/ - API Root