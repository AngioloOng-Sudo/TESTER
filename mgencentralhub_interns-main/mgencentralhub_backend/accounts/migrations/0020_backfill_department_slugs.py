from django.db import migrations
from django.utils.text import slugify


def backfill_department_slugs(apps, schema_editor):
    Department = apps.get_model('accounts', 'Department')

    for department in Department.objects.all().order_by('id'):
        if department.slug or not department.name:
            continue

        base_slug = slugify(department.name) or "department"
        slug_candidate = base_slug
        counter = 1

        while Department.objects.filter(slug=slug_candidate).exclude(pk=department.pk).exists():
            slug_candidate = f"{base_slug}-{counter}"
            counter += 1

        department.slug = slug_candidate
        department.save(update_fields=['slug'])


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0019_accesslog_session_id'),
    ]

    operations = [
        migrations.RunPython(backfill_department_slugs, noop_reverse),
    ]
