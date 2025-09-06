from django.db import models
from django.utils import timezone

class BoothData(models.Model):
    booth_number = models.IntegerField(unique=True)
    name = models.CharField(max_length=255)
    contact = models.CharField(max_length=15)
    location = models.CharField(max_length=500)
    manual_vote_count = models.IntegerField(default=0)
    image_vote_count = models.IntegerField(null=True, blank=True)
    image = models.ImageField(upload_to='vote_images/', null=True, blank=True)
    timeframe = models.CharField(max_length=50)
    timestamp = models.DateTimeField(default=timezone.now)
    total_eligible_voters = models.IntegerField(default=1000)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['booth_number']

    def __str__(self):
        return f"Booth {self.booth_number} - {self.name}"

    @property
    def vote_mismatch(self):
        if self.image_vote_count is not None:
            return abs(self.manual_vote_count - self.image_vote_count)
        return 0

    @property
    def has_mismatch(self):
        from django.conf import settings
        threshold = getattr(settings, 'MISMATCH_THRESHOLD', 5)
        return self.vote_mismatch > threshold


class Alert(models.Model):
    booth_data = models.ForeignKey(BoothData, on_delete=models.CASCADE, related_name='alerts')
    message = models.TextField()
    manual_votes = models.IntegerField()
    image_votes = models.IntegerField()
    difference = models.IntegerField()
    resolved = models.BooleanField(default=False)
    resolved_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        status = "Resolved" if self.resolved else "Active"
        return f"Alert for Booth {self.booth_data.booth_number} - {status}"

    def resolve(self):
        self.resolved = True
        self.resolved_at = timezone.now()
        self.save()


class VoteProcessingLog(models.Model):
    booth_data = models.ForeignKey(BoothData, on_delete=models.CASCADE)
    processing_started = models.DateTimeField(auto_now_add=True)
    processing_completed = models.DateTimeField(null=True, blank=True)
    image_processed = models.BooleanField(default=False)
    vote_count_extracted = models.IntegerField(null=True, blank=True)
    processing_error = models.TextField(null=True, blank=True)
    confidence_score = models.FloatField(null=True, blank=True)

    class Meta:
        ordering = ['-processing_started']

    def __str__(self):
        return f"Processing log for Booth {self.booth_data.booth_number}"