# marketplace/management/commands/seed_products.py

from django.core.management.base import BaseCommand
from marketplace.models import Product, ProductCategory

class Command(BaseCommand):
    help = "Seed the database with initial marketplace products"

    def handle(self, *args, **options):

        products = [
            {
                "name": "Advanced Cybersecurity Suite",
                "description": "Enterprise-grade cybersecurity protection with 24/7 monitoring, threat detection, and compliance management.",
                "category": ProductCategory.CYBERSECURITY,
                "price": 125000,
                "tags": ["AI-Powered", "24/7 Support", "Compliance"],
                "features": ["Threat Detection", "Real-time Monitoring", "Security Reports"],
                "image": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop",
                "featured": True,
                "stock": 150,
            },
            {
                "name": "Managed Cloud Infrastructure",
                "description": "Scalable cloud and server infrastructure with backup, monitoring, and disaster recovery.",
                "category": ProductCategory.CLOUD_SERVERS,
                "price": 98000,
                "tags": ["Cloud", "Scalable", "High Availability"],
                "features": ["Auto-scaling", "Daily Backups", "99.9% Uptime"],
                "image": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop",
                "featured": True,
                "stock": 200,
            },
            {
                "name": "Enterprise Networking Bundle",
                "description": "Enterprise networking hardware with full installation and lifetime support.",
                "category": ProductCategory.NETWORKING,
                "price": 76000,
                "tags": ["Enterprise", "High-Speed", "Managed"],
                "features": ["Router & Switch Setup", "Structured Cabling", "24/7 Support"],
                "image": "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&auto=format&fit=crop",
                "featured": True,
                "stock": 120,
            },
            {
                "name": "Business Software Solutions Suite",
                "description": "Complete enterprise software solution for operations, finance, and collaboration.",
                "category": ProductCategory.SOFTWARE_SOLUTIONS,
                "price": 54000,
                "tags": ["Business", "Productivity", "Cloud-enabled"],
                "features": ["Document System", "Team Collaboration", "Data Management"],
                "image": "https://images.unsplash.com/photo-1581276879432-15e50529f34b?w=800&auto=format&fit=crop",
                "featured": True,
                "stock": 300,
            },
            {
                "name": "Professional Workstation Package",
                "description": "High-performance desktops bundled with professional-grade monitors.",
                "category": ProductCategory.HARDWARE_DEVICES,
                "price": 135000,
                "tags": ["Performance", "Professional", "Workstation"],
                "features": ["Intel i9 CPU", "32GB RAM", "4K Display"],
                "image": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop",
                "featured": True,
                "stock": 90,
            },
            {
                "name": "IT Training & Certification Program",
                "description": "Professional training courses and certification programs for IT teams.",
                "category": ProductCategory.TRAINING_CERTIFICATION,
                "price": 18000,
                "tags": ["Training", "Certification", "Professional Growth"],
                "features": ["Instructor-led Courses", "Certification Exams", "Learning Portal"],
                "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop",
                "featured": True,
                "stock": 500,
            },
            {
                "name": "Enterprise IT Infrastructure Package",
                "description": "Complete IT infrastructure setup including servers, networking, and security.",
                "category": ProductCategory.INFRASTRUCTURE,
                "price": 260000,
                "tags": ["Infrastructure", "Enterprise", "Scalable"],
                "features": ["Server Deployment", "Network Setup", "Security Hardening"],
                "image": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop",
                "featured": True,
                "stock": 60,
            },
            {
                "name": "Business Digital Transformation Package",
                "description": "All-in-one IT package to modernize and digitize business operations.",
                "category": ProductCategory.BUSINESS_PACKAGES,
                "price": 175000,
                "tags": ["Digital Transformation", "Automation", "Business Growth"],
                "features": ["Cloud Migration", "Process Automation", "System Integration"],
                "image": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&auto=format&fit=crop",
                "featured": True,
                "stock": 80,
            },
            {
                "name": "ChatGPT Enterprise Assistant 🤖",
                "description": "AI-powered assistant for customer support, automation, analytics, and internal tools.",
                "category": ProductCategory.SOFTWARE_SOLUTIONS,
                "price": 25000,
                "tags": ["AI", "Automation", "Chatbot"],
                "features": ["Smart Chatbot", "Workflow Automation", "Business Intelligence"],
                "image": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop",
                "featured": True,
                "stock": 9999,
            },
        ]

        created = 0

        for product in products:
            if not Product.objects.filter(name=product["name"]).exists():
                Product.objects.create(**product)
                created += 1
                self.stdout.write(self.style.SUCCESS(f"✔ Added: {product['name']}"))

        self.stdout.write(self.style.SUCCESS(f"\n✅ Successfully seeded {created} products"))
