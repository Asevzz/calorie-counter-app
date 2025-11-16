# api/models.py
from django.db import models
from django.contrib.auth.models import User

# Модель Product и Consumption остаются без изменений, если вы их создавали

class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    height = models.FloatField()
    weight = models.FloatField()
    age = models.IntegerField()
    gender = models.CharField(max_length=10) # 'male' или 'female'
    activity = models.FloatField() # Коэффициент активности
    daily_calories_goal = models.IntegerField()

    def __str__(self):
        return self.user.username

# Модель для баннеров в карусели
class Banner(models.Model):
    title = models.CharField(max_length=200, help_text="Внутреннее название баннера")
    image = models.ImageField(upload_to='banners/', help_text="Изображение для баннера")
    link = models.URLField(max_length=200, blank=True, null=True, help_text="Ссылка, куда ведет баннер (необязательно)")
    order = models.PositiveIntegerField(default=0, help_text="Порядок сортировки (чем меньше, тем раньше)")
    is_active = models.BooleanField(default=True, help_text="Отображается ли баннер на сайте")

    class Meta:
        ordering = ['order'] # Сортируем по полю order
        verbose_name = "Баннер"
        verbose_name_plural = "Баннеры"

    def __str__(self):
        return self.title

# Модель для видео-карточек
class VideoCard(models.Model):
    youtube_url = models.URLField(max_length=200, help_text="Ссылка на видео в YouTube")
    title = models.CharField(max_length=200, help_text="Название видео (введите вручную)")
    description = models.TextField(help_text="Краткое описание, которое вводится вручную")
    thumbnail = models.ImageField(upload_to='video_thumbnails/', help_text="Обложка видео (загрузите вручную)")
    is_active = models.BooleanField(default=True, help_text="Отображается ли видео на сайте")

    class Meta:
        ordering = ['id']
        verbose_name = "Видео-карточка"
        verbose_name_plural = "Видео-карточки"

    def __str__(self):
        return self.title or self.youtube_url