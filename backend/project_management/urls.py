"""
URL configuration for project_management project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from graphene_django.views import GraphQLView
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from .views import get_csrf

graphql_view = GraphQLView.as_view(graphiql=True)
if getattr(settings, 'GRAPHQL_CSRF_EXEMPT', False):
    graphql_view = csrf_exempt(graphql_view)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('graphql/', graphql_view),
    path('csrf/', get_csrf),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
