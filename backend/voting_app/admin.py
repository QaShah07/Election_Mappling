from django.contrib import admin
from .models import BoothData, Alert, VoteProcessingLog


# ✅ Custom filter for has_mismatch
class HasMismatchFilter(admin.SimpleListFilter):
    title = 'Has mismatch'
    parameter_name = 'has_mismatch'

    def lookups(self, request, model_admin):
        return (
            ('yes', 'Yes'),
            ('no', 'No'),
        )

    def queryset(self, request, queryset):
        if self.value() == 'yes':
            # Adjust this condition if mismatch is determined differently
            return queryset.filter(vote_mismatch=True)
        if self.value() == 'no':
            return queryset.filter(vote_mismatch=False)
        return queryset


@admin.register(BoothData)
class BoothDataAdmin(admin.ModelAdmin):
    list_display = [
        'booth_number', 'name', 'contact', 'location',
        'manual_vote_count', 'image_vote_count',
        'vote_mismatch', 'has_mismatch', 'timestamp'
    ]
    list_filter = ['timeframe', HasMismatchFilter, 'created_at']
    search_fields = ['booth_number', 'name', 'location', 'contact']
    ordering = ['booth_number']
    readonly_fields = ['created_at', 'updated_at', 'vote_mismatch', 'has_mismatch']


@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    list_display = [
        'id', 'booth_number', 'manual_votes', 'image_votes',
        'difference', 'resolved', 'created_at'
    ]
    list_filter = ['resolved', 'created_at']
    search_fields = ['booth_data__booth_number', 'booth_data__name']
    ordering = ['-created_at']
    readonly_fields = ['created_at']

    def booth_number(self, obj):
        return obj.booth_data.booth_number
    booth_number.short_description = 'Booth Number'


@admin.register(VoteProcessingLog)
class VoteProcessingLogAdmin(admin.ModelAdmin):
    list_display = [
        'id', 'booth_number', 'processing_started', 'processing_completed',
        'image_processed', 'vote_count_extracted', 'confidence_score'
    ]
    list_filter = ['image_processed', 'processing_started']
    search_fields = ['booth_data__booth_number']
    ordering = ['-processing_started']
    readonly_fields = ['processing_started']

    def booth_number(self, obj):
        return obj.booth_data.booth_number
    booth_number.short_description = 'Booth Number'
