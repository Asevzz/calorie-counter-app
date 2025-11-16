# api/views.py
from rest_framework import generics, permissions
from .serializers import RegisterSerializer, ProfileSerializer
from .models import Profile
from rest_framework.permissions import AllowAny # Разрешаем доступ всем
from rest_framework import generics
from .models import Banner, VideoCard
from .serializers import BannerSerializer, VideoCardSerializer

class RegisterView(generics.CreateAPIView):
    """
    Представление для регистрации нового пользователя.
    """
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny] # Разрешить всем доступ к регистрации

class ProfileView(generics.RetrieveUpdateAPIView):
    """
    Представление для получения и обновления профиля пользователя.
    """
    serializer_class = ProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user.profile

# Представление для получения списка активных баннеров
class BannerListView(generics.ListAPIView):
    queryset = Banner.objects.filter(is_active=True) # Берем только активные баннеры
    serializer_class = BannerSerializer
    permission_classes = [AllowAny] # Доступ разрешен без токена

# Представление для получения списка активных видео
class VideoCardListView(generics.ListAPIView):
    queryset = VideoCard.objects.filter(is_active=True) # Берем только активные видео
    serializer_class = VideoCardSerializer
    permission_classes = [AllowAny] # Доступ разрешен без токена