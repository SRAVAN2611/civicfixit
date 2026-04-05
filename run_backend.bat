@echo off 
title CivicFixIt Backend 
cd backend 
if not exist venv ( python -m venv venv ) 
call venv\Scripts\activate 
echo Checking Python dependencies... 
pip install -r requirements.txt 
python app.py 
