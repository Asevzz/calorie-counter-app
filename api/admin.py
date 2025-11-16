# api/admin.py

from django.contrib import admin
from .models import Profile, Banner, VideoCard # 1. Импортируем наши новые модели

# --- Настройка отображения для модели Banner ---
@admin.register(Banner)
class BannerAdmin(admin.ModelAdmin):
    list_display = ('title', 'order', 'is_active', 'link') # Какие поля показывать в списке
    list_filter = ('is_active',) # Фильтр сбоку
    search_fields = ('title',) # Поиск по названию
    list_editable = ('order', 'is_active') # Какие поля можно редактировать прямо в списке

# --- Настройка отображения для модели VideoCard ---
@admin.register(VideoCard)
class VideoCardAdmin(admin.ModelAdmin):
    list_display = ('title', 'youtube_url', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('title', 'youtube_url')

# --- Регистрируем модель Profile (если еще не зарегистрирована) ---
# Это позволит нам видеть профили пользователей в админке
@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'height', 'weight', 'daily_calories_goal')

