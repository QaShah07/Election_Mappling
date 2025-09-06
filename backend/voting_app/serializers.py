from rest_framework import serializers
from .models import BoothData, Alert, VoteProcessingLog

class BoothDataSerializer(serializers.ModelSerializer):
    vote_mismatch = serializers.ReadOnlyField()
    has_mismatch = serializers.ReadOnlyField()

    class Meta:
        model = BoothData
        fields = [
            'id', 'booth_number', 'name', 'contact', 'location',
            'manual_vote_count', 'image_vote_count', 'image',
            'timeframe', 'timestamp', 'total_eligible_voters',
            'vote_mismatch', 'has_mismatch', 'created_at', 'updated_at'
        ]

    def validate_booth_number(self, value):
        if value <= 0:
            raise serializers.ValidationError("Booth number must be positive.")
        return value

    def validate_manual_vote_count(self, value):
        if value < 0:
            raise serializers.ValidationError("Vote count cannot be negative.")
        return value


class AlertSerializer(serializers.ModelSerializer):
    booth_number = serializers.IntegerField(source='booth_data.booth_number', read_only=True)
    name = serializers.CharField(source='booth_data.name', read_only=True)
    contact = serializers.CharField(source='booth_data.contact', read_only=True)
    location = serializers.CharField(source='booth_data.location', read_only=True)
    timestamp = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = Alert
        fields = [
            'id', 'booth_number', 'name', 'contact', 'location',
            'message', 'manual_votes', 'image_votes', 'difference',
            'resolved', 'resolved_at', 'timestamp', 'created_at'
        ]


class VoteProcessingLogSerializer(serializers.ModelSerializer):
    booth_number = serializers.IntegerField(source='booth_data.booth_number', read_only=True)

    class Meta:
        model = VoteProcessingLog
        fields = [
            'id', 'booth_number', 'processing_started', 'processing_completed',
            'image_processed', 'vote_count_extracted', 'processing_error',
            'confidence_score'
        ]


class ImageProcessingSerializer(serializers.Serializer):
    image = serializers.ImageField()
    booth_number = serializers.IntegerField(required=False)

    def validate_image(self, value):
        # Validate image size (max 10MB)
        if value.size > 10 * 1024 * 1024:
            raise serializers.ValidationError("Image size should be less than 10MB.")
        
        # Validate image format
        allowed_formats = ['JPEG', 'JPG', 'PNG']
        if hasattr(value, 'image'):
            if value.image.format not in allowed_formats:
                raise serializers.ValidationError(
                    f"Unsupported image format. Allowed formats: {', '.join(allowed_formats)}"
                )
        
        return value