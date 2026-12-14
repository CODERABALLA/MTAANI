
from rest_framework import serializers
from .models import Task, Application


class ApplicationSerializer(serializers.ModelSerializer):
    applicant_name = serializers.CharField(
        source='applicant.username',
        read_only=True,
    )

    class Meta:
        model = Application
        fields = ['id', 'applicant', 'applicant_name', 'created_at']
        read_only_fields = fields


class TaskSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(
        source='owner.username',
        read_only=True,
    )
    assigned_to_name = serializers.CharField(
        source='assigned_to.username',
        read_only=True,
        allow_null=True,
    )
    applicants_count = serializers.SerializerMethodField()
    applicants = serializers.SerializerMethodField()
    i_applied = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = [
            'id',
            'owner',
            'owner_name',
            'title',
            'description',
            'area',
            'category',
            'pay',
            'status',
            'assigned_to',
            'assigned_to_name',
            'applicants_count',
            'applicants',
            'i_applied',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'owner',
            'owner_name',
            'status',
            'assigned_to',
            'assigned_to_name',
            'applicants_count',
            'applicants',
            'i_applied',
            'created_at',
        ]

    def get_applicants_count(self, obj):
        return obj.applications.count()

    def get_applicants(self, obj):
        request = self.context.get('request')

        if request and request.user.is_authenticated:
            if obj.owner_id == request.user.id:
                return ApplicationSerializer(
                    obj.applications.select_related('applicant'),
                    many=True,
                ).data

        return []

    def get_i_applied(self, obj):
        request = self.context.get('request')

        if request and request.user.is_authenticated:
            return obj.applications.filter(
                applicant=request.user
            ).exists()

        return False

    def validate_pay(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                'Pay must be greater than zero.'
            )
        return value
