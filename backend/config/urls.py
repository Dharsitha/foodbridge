from django.urls import include, path
from rest_framework.routers import DefaultRouter
from food.views import FoodPostViewSet

router = DefaultRouter()
router.register("posts", FoodPostViewSet)

urlpatterns = [path("api/", include(router.urls))]
