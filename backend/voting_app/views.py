import os
import cv2
import numpy as np
from datetime import datetime, time
from django.conf import settings
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404

from .models import BoothData, Alert, VoteProcessingLog
from .serializers import (
    BoothDataSerializer, AlertSerializer, VoteProcessingLogSerializer,
    ImageProcessingSerializer
)
from .ai_vote_counter import AIVoteCounter

class BoothDataViewSet(viewsets.ModelViewSet):
    queryset = BoothData.objects.all()
    serializer_class = BoothDataSerializer
    lookup_field = 'booth_number'

    def get_object(self):
        booth_number = self.kwargs.get('booth_number')
        return get_object_or_404(BoothData, booth_number=booth_number)

    def perform_create(self, serializer):
        booth_data = serializer.save()
        
        # Process image if provided
        if booth_data.image:
            self.process_booth_image(booth_data)

    def perform_update(self, serializer):
        booth_data = serializer.save()
        
        # Process image if it was updated
        if 'image' in serializer.validated_data and booth_data.image:
            self.process_booth_image(booth_data)

    def process_booth_image(self, booth_data):
        """Process booth image to extract vote count using AI"""
        log = VoteProcessingLog.objects.create(booth_data=booth_data)
        
        try:
            # Initialize AI vote counter
            vote_counter = AIVoteCounter()
            
            # Process the image
            result = vote_counter.count_votes_from_image(booth_data.image.path)
            
            # Update booth data with AI results
            booth_data.image_vote_count = result['vote_count']
            booth_data.save()
            
            # Update processing log
            log.image_processed = True
            log.vote_count_extracted = result['vote_count']
            log.confidence_score = result.get('confidence', 0.0)
            log.processing_completed = timezone.now()
            log.save()
            
            # Check for mismatch and create alert if necessary
            self.check_and_create_alert(booth_data)
            
        except Exception as e:
            log.processing_error = str(e)
            log.processing_completed = timezone.now()
            log.save()
            print(f"Error processing image for booth {booth_data.booth_number}: {e}")

    def check_and_create_alert(self, booth_data):
        """Check for vote mismatch and create alert if threshold exceeded"""
        if booth_data.has_mismatch:
            difference = booth_data.manual_vote_count - booth_data.image_vote_count
            
            # Check if alert already exists for this booth
            existing_alert = Alert.objects.filter(
                booth_data=booth_data,
                resolved=False
            ).first()
            
            if not existing_alert:
                Alert.objects.create(
                    booth_data=booth_data,
                    message=f"Vote mismatch detected in Booth {booth_data.booth_number}",
                    manual_votes=booth_data.manual_vote_count,
                    image_votes=booth_data.image_vote_count,
                    difference=difference
                )

    @action(detail=False, methods=['get'])
    def scheduled_data_fetch(self, request):
        """Fetch data based on scheduled time slots"""
        current_time = timezone.now().time()
        current_timeframe = self.get_current_timeframe(current_time)
        
        if current_timeframe:
            booths = BoothData.objects.filter(timeframe=current_timeframe)
            serializer = self.get_serializer(booths, many=True)
            return Response({
                'timeframe': current_timeframe,
                'booth_count': booths.count(),
                'data': serializer.data
            })
        
        return Response({
            'message': 'Outside scheduled data fetch windows',
            'current_time': current_time.strftime('%H:%M'),
            'scheduled_windows': settings.VOTE_PROCESSING_TIME_SLOTS
        })

    def get_current_timeframe(self, current_time):
        """Determine if current time falls within scheduled fetch windows"""
        time_slots = settings.VOTE_PROCESSING_TIME_SLOTS
        
        for start_str, end_str in time_slots:
            start_time = time.fromisoformat(start_str)
            end_time = time.fromisoformat(end_str)
            
            if start_time <= current_time <= end_time:
                return f"{start_str} - {end_str}"
        
        return None


class AlertViewSet(viewsets.ModelViewSet):
    queryset = Alert.objects.all()
    serializer_class = AlertSerializer

    @action(detail=True, methods=['patch'])
    def resolve(self, request, pk=None):
        """Mark an alert as resolved"""
        alert = self.get_object()
        alert.resolve()
        
        serializer = self.get_serializer(alert)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def active(self, request):
        """Get all active (unresolved) alerts"""
        active_alerts = Alert.objects.filter(resolved=False)
        serializer = self.get_serializer(active_alerts, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def resolved(self, request):
        """Get all resolved alerts"""
        resolved_alerts = Alert.objects.filter(resolved=True)
        serializer = self.get_serializer(resolved_alerts, many=True)
        return Response(serializer.data)


class ImageProcessingViewSet(viewsets.ViewSet):
    parser_classes = (MultiPartParser, FormParser)

    @action(detail=False, methods=['post'])
    def process_image(self, request):
        """Process uploaded image to extract vote count"""
        serializer = ImageProcessingSerializer(data=request.data)
        
        if serializer.is_valid():
            image_file = serializer.validated_data['image']
            booth_number = serializer.validated_data.get('booth_number')
            
            try:
                # Save temporary image file
                temp_path = f"/tmp/{image_file.name}"
                with open(temp_path, 'wb+') as destination:
                    for chunk in image_file.chunks():
                        destination.write(chunk)
                
                # Process image with AI
                vote_counter = AIVoteCounter()
                result = vote_counter.count_votes_from_image(temp_path)
                
                # Clean up temporary file
                os.remove(temp_path)
                
                return Response({
                    'vote_count': result['vote_count'],
                    'confidence': result.get('confidence', 0.0),
                    'processing_time': result.get('processing_time', 0),
                    'booth_number': booth_number
                }, status=status.HTTP_200_OK)
                
            except Exception as e:
                return Response({
                    'error': f"Error processing image: {str(e)}"
                }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class VoteProcessingLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = VoteProcessingLog.objects.all()
    serializer_class = VoteProcessingLogSerializer

    @action(detail=False, methods=['get'])
    def recent(self, request):
        """Get recent processing logs"""
        recent_logs = VoteProcessingLog.objects.all()[:50]
        serializer = self.get_serializer(recent_logs, many=True)
        return Response(serializer.data)