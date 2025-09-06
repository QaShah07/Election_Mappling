from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BoothDataViewSet, AlertViewSet, ImageProcessingViewSet, VoteProcessingLogViewSet

router = DefaultRouter()
router.register(r'booths', BoothDataViewSet)
router.register(r'alerts', AlertViewSet)
router.register(r'processing-logs', VoteProcessingLogViewSet)

# For image processing, we'll use a separate viewset
image_processing = ImageProcessingViewSet.as_view({'post': 'process_image'})

urlpatterns = [
    path('', include(router.urls)),
    path('process-image/', image_processing, name='process-image'),
]