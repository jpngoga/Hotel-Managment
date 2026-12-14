
from django.db import migrations


def create_room_categories(apps, schema_editor):
    RoomCategory = apps.get_model('rooms', 'RoomCategory')
    Room = apps.get_model('rooms', 'Room')

    categories = [
        {
            'name': 'Single',
            'code': 'SINGLE',
            'description': 'Single room category.',
        },
        {
            'name': 'Double',
            'code': 'DOUBLE',
            'description': 'Double room category.',
        },
        {
            'name': 'Deluxe',
            'code': 'DELUXE',
            'description': 'Deluxe room category.',
        },
        {
            'name': 'Suite',
            'code': 'SUITE',
            'description': 'Suite room category.',
        },
    ]

    for category_data in categories:
        category, created = RoomCategory.objects.get_or_create(
            code=category_data['code'],
            defaults=category_data,
        )

        Room.objects.filter(
            room_type=category_data['code'],
            category__isnull=True,
        ).update(category=category)


def reverse_room_categories(apps, schema_editor):
    RoomCategory = apps.get_model('rooms', 'RoomCategory')
    Room = apps.get_model('rooms', 'Room')

    Room.objects.filter(
        category__code__in=['SINGLE', 'DOUBLE', 'DELUXE', 'SUITE']
    ).update(category=None)

    RoomCategory.objects.filter(
        code__in=['SINGLE', 'DOUBLE', 'DELUXE', 'SUITE']
    ).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('rooms', '0002_roomcategory_room_category'),
    ]

    operations = [
        migrations.RunPython(
            create_room_categories,
            reverse_room_categories,
        ),
    ]
