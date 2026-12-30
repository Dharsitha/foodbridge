from django.db import models

class FoodPost(models.Model):
    food = models.CharField(max_length=100)
    quantity = models.PositiveIntegerField()
    location = models.CharField(max_length=200)
    claimed = models.BooleanField(default=False)
    