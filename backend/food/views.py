from rest_framework import serializers, viewsets
from .models import FoodPost

class FoodPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodPost
        fields = "__all__"

class FoodPostViewSet(viewsets.ModelViewSet):
    queryset = FoodPost.objects.all()
    serializer_class = FoodPostSerializer