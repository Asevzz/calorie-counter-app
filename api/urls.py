# api/urls.py
from django.urls import path
from .views import RegisterView, ProfileView, BannerListView, VideoCardListView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('banners/', BannerListView.as_view(), name='banner-list'),
    path('videos/', VideoCardListView.as_view(), name='video-list'),
]
