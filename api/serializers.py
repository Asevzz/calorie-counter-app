# api/serializers.py
from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Profile
from .models import Banner, VideoCard # Импортируем новые модели

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        # Мы не хотим, чтобы пользователь мог менять свой ID или ID юзера
        fields = ['height', 'weight', 'age', 'gender', 'activity', 'daily_calories_goal']

class RegisterSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer()

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'profile']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        profile_data = validated_data.pop('profile')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        Profile.objects.create(user=user, **profile_data)
        return user

class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = ['id', 'title', 'image', 'link'] # Какие поля отдавать фронтенду

class VideoCardSerializer(serializers.ModelSerializer):
    class Meta:
        model = VideoCard
        fields = ['id', 'youtube_url', 'title', 'description', 'thumbnail'] 