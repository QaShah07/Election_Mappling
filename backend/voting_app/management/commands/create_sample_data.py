import random
from django.core.management.base import BaseCommand
from django.utils import timezone
from django.db import models
from voting_app.models import BoothData, Alert


class Command(BaseCommand):
    help = 'Create sample voting data for testing'

    def add_arguments(self, parser):
        parser.add_argument('--booths', type=int, default=10, help='Number of booths to create')
        parser.add_argument('--clear', action='store_true', help='Clear existing data first')

    def handle(self, *args, **options):
        if options['clear']:
            self.stdout.write('Clearing existing data...')
            BoothData.objects.all().delete()
            Alert.objects.all().delete()

        booth_count = options['booths']

        # Sample names and locations
        names = [
            'Rajesh Kumar', 'Priya Sharma', 'Amit Singh', 'Sunita Devi',
            'Ravi Gupta', 'Meera Patel', 'Suresh Yadav', 'Kavita Joshi',
            'Prakash Verma', 'Anita Mishra', 'Deepak Tiwari', 'Sita Ram'
        ]

        locations = [
            'Gandhi Community Center', 'Nehru Primary School', 'District Library',
            'Municipal Hall', 'Community Health Center', 'Government Office',
            'Panchayat Bhavan', 'Senior Secondary School', 'Post Office',
            'Block Development Office', 'Tehsil Office', 'Police Station'
        ]

        time_frames = ['07:00-07:30', '09:00-09:30', '13:00-13:30', '15:30-16:00']

        self.stdout.write(f'Creating {booth_count} sample booths...')

        booths_created = 0
        alerts_created = 0

        for i in range(1, booth_count + 1):
            # Check if booth already exists → update instead of duplicating
            booth, created = BoothData.objects.get_or_create(
                booth_number=i,
                defaults={
                    "name": random.choice(names),
                    "contact": f"98765432{i:02d}",
                    "location": random.choice(locations),
                    "manual_vote_count": random.randint(80, 450),
                    "image_vote_count": random.randint(80, 450),
                    "timeframe": random.choice(time_frames),
                    "timestamp": timezone.now(),
                    "total_eligible_voters": random.randint(500, 800),
                }
            )

            if not created:
                # Update existing booth with new random values
                manual_votes = random.randint(80, 450)
                create_mismatch = random.choice([True, False, False])  # 1/3 chance
                if create_mismatch:
                    mismatch_amount = random.randint(10, 50)
                    image_votes = manual_votes + (random.choice([-1, 1]) * mismatch_amount)
                else:
                    image_votes = manual_votes + random.randint(-3, 3)

                booth.name = random.choice(names)
                booth.contact = f"98765432{i:02d}"
                booth.location = random.choice(locations)
                booth.manual_vote_count = manual_votes
                booth.image_vote_count = max(0, image_votes)
                booth.timeframe = random.choice(time_frames)
                booth.timestamp = timezone.now()
                booth.total_eligible_voters = random.randint(500, 800)
                booth.save()

            booths_created += 1

            # Create or update alert if mismatch exists
            if booth.has_mismatch:
                alert, _ = Alert.objects.update_or_create(
                    booth_data=booth,
                    defaults={
                        "message": f"Vote mismatch detected in Booth {booth.booth_number}",
                        "manual_votes": booth.manual_vote_count,
                        "image_votes": booth.image_vote_count,
                        "difference": booth.manual_vote_count - booth.image_vote_count,
                        "resolved": random.choice([False, False, True]),  # 1/3 chance resolved
                    }
                )
                alerts_created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully created/updated {booths_created} booths and {alerts_created} alerts'
            )
        )

        # Print summary
        total_votes = BoothData.objects.aggregate(
            total=models.Sum('manual_vote_count')
        )['total'] or 0

        active_alerts = Alert.objects.filter(resolved=False).count()

        self.stdout.write("\nSummary:")
        self.stdout.write(f'- Total booths: {booths_created}')
        self.stdout.write(f'- Total votes: {total_votes:,}')
        self.stdout.write(f'- Active alerts: {active_alerts}')
        self.stdout.write(f'- Resolved alerts: {alerts_created - active_alerts}')
