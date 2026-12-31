from django.contrib.auth import authenticate
from django.contrib.auth.models import Group, User
from rest_framework import serializers, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import FoodPost

def has_role(user, role):
    return user.groups.filter(name=role).exists()

def login_data(user):
    token, _ = Token.objects.get_or_create(user=user)
    return {"token": token.key, "role": "donor" if has_role(user, "donor") else "ngo"}

class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(min_length=8)
    role = serializers.ChoiceField(choices=["donor", "ngo"])

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise ValidationError("Username already taken")
        return value

@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    form = RegisterSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    user = User.objects.create_user(data["username"], password=data["password"])
    group, _ = Group.objects.get_or_create(name=data["role"])
    user.groups.add(group)
    return Response(login_data(user))

@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):
    user = authenticate(username=request.data.get("username"), password=request.data.get("password"))
    if not user:
        raise ValidationError("Wrong username or password")
    return Response(login_data(user))

class FoodPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodPost
        fields = "__all__"
        read_only_fields = ["claimed", "donor", "claimed_by"]

class FoodPostViewSet(viewsets.ModelViewSet):
    queryset = FoodPost.objects.all()
    serializer_class = FoodPostSerializer
    http_method_names = ["get", "post"]

    def perform_create(self, serializer):
        if not has_role(self.request.user, "donor"):
            raise PermissionDenied("Only donors can post food")
        serializer.save(donor=self.request.user)

    @action(detail=True, methods=["post"])
    def claim(self, request, pk=None):
        if not has_role(request.user, "ngo"):
            raise PermissionDenied("Only NGOs can claim food")
        post = self.get_object()
        updated = FoodPost.objects.filter(pk=post.pk, claimed=False).update(claimed=True, claimed_by=request.user)
        if not updated:
            raise ValidationError("Already claimed")
        return Response({"claimed": True})