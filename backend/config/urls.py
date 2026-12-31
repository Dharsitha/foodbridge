from django.urls import include, path
from rest_framework.routers import DefaultRouter
from food.views import FoodPostViewSet, login, register

router = DefaultRouter()
router.register("posts", FoodPostViewSet)

urlpatterns = [
    path("api/register/", register),
    path("api/login/", login),
    path("api/", include(router.urls)),
]