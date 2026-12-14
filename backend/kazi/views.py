
from django.shortcuts import get_object_or_404
from django.db import transaction

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from .models import Task, Application
from .serializers import TaskSerializer, ApplicationSerializer


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticatedOrReadOnly])
def task_list(request):
    if request.method == 'GET':
        tasks = Task.objects.select_related(
            'owner', 'assigned_to'
        ).prefetch_related('applications__applicant')

        category = request.query_params.get('category')
        task_status = request.query_params.get('status')
        search = request.query_params.get('search')

        if category:
            tasks = tasks.filter(category=category)

        if task_status:
            tasks = tasks.filter(status=task_status)

        if search:
            from django.db.models import Q
            tasks = tasks.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(area__icontains=search)
            )

        serializer = TaskSerializer(
            tasks,
            many=True,
            context={'request': request},
        )
        return Response(serializer.data)

    serializer = TaskSerializer(
        data=request.data,
        context={'request': request},
    )

    if serializer.is_valid():
        serializer.save(owner=request.user)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticatedOrReadOnly])
def task_detail(request, pk):
    task = get_object_or_404(Task, pk=pk)

    if request.method == 'GET':
        serializer = TaskSerializer(
            task,
            context={'request': request},
        )
        return Response(serializer.data)

    if not request.user.is_authenticated:
        return Response(
            {'detail': 'Authentication required.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if task.owner_id != request.user.id:
        return Response(
            {'detail': 'You can only manage your own tasks.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    if request.method == 'DELETE':
        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    serializer = TaskSerializer(
        task,
        data=request.data,
        partial=(request.method == 'PATCH'),
        context={'request': request},
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def apply_to_task(request, pk):
    task = get_object_or_404(Task, pk=pk)

    if task.status != 'open':
        return Response(
            {'detail': 'This task is no longer accepting applications.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if task.owner_id == request.user.id:
        return Response(
            {'detail': 'You cannot apply for your own task.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    application, created = Application.objects.get_or_create(
        task=task,
        applicant=request.user,
    )

    if not created:
        return Response(
            {'detail': 'You have already applied for this task.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    return Response(
        ApplicationSerializer(application).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def withdraw_application(request, pk):
    task = get_object_or_404(Task, pk=pk)

    if task.status != 'open':
        return Response(
            {'detail': 'Applications can only be withdrawn while the task is open.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    application = Application.objects.filter(
        task=task,
        applicant=request.user,
    ).first()

    if not application:
        return Response(
            {'detail': 'You have not applied for this task.'},
            status=status.HTTP_404_NOT_FOUND,
        )

    application.delete()

    return Response(
        {'detail': 'Application withdrawn successfully.'},
        status=status.HTTP_200_OK,
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def task_applicants(request, pk):
    task = get_object_or_404(Task, pk=pk)

    if task.owner_id != request.user.id:
        return Response(
            {'detail': 'Only the task owner can view applicants.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    applications = task.applications.select_related('applicant')

    serializer = ApplicationSerializer(applications, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def assign_task(request, pk):
    task = get_object_or_404(Task, pk=pk)

    if task.owner_id != request.user.id:
        return Response(
            {'detail': 'Only the task owner can assign a worker.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    if task.status != 'open':
        return Response(
            {'detail': 'Only open tasks can be assigned.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    applicant_id = request.data.get('applicant_id')

    if not applicant_id:
        return Response(
            {'detail': 'applicant_id is required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    application = get_object_or_404(
        Application,
        task=task,
        applicant_id=applicant_id,
    )

    task.assigned_to = application.applicant
    task.status = 'assigned'
    task.save(update_fields=['assigned_to', 'status'])

    serializer = TaskSerializer(
        task,
        context={'request': request},
    )
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def complete_task(request, pk):
    task = get_object_or_404(Task, pk=pk)

    if task.owner_id != request.user.id:
        return Response(
            {'detail': 'Only the task owner can complete it.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    if task.status != 'assigned':
        return Response(
            {'detail': 'Only assigned tasks can be completed.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    task.status = 'done'
    task.save(update_fields=['status'])

    serializer = TaskSerializer(
        task,
        context={'request': request},
    )
    return Response(serializer.data)
