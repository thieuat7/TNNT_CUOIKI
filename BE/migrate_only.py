# migrate_only.py
import os
import django
from django.core.management import call_command

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')

# ⚠️ KHÔNG import bất kỳ module nào khác
django.setup()

call_command('makemigrations')
call_command('migrate')
