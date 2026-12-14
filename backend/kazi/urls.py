
from django.urls import path
from . import views

urlpatterns = [
    path('tasks/', views.task_list, name='task-list'),
    path('tasks/<int:pk>/', views.task_detail, name='task-detail'),
    path('tasks/<int:pk>/apply/', views.apply_to_task, name='apply-to-task'),
    path('tasks/<int:pk>/withdraw/', views.withdraw_application, name='withdraw-application'),
    path('tasks/<int:pk>/applicants/', views.task_applicants, name='task-applicants'),
    path('tasks/<int:pk>/assign/', views.assign_task, name='assign-task'),
    path('tasks/<int:pk>/complete/', views.complete_task, name='complete-task'),
]
