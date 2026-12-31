from django.contrib.auth.models import User
from django.db import models

class FoodPost(models.Model):
    food = models.CharField(max_length=100)
    quantity = models.PositiveIntegerField()
    location = models.CharField(max_length=200)
    claimed = models.BooleanField(default=False)
    donor = models.ForeignKey(User, models.CASCADE, null=True, blank=True, related_name="donations")
    claimed_by = models.ForeignKey(User, models.SET_NULL, null=True, blank=True, related_name="claims")