# Admin Analytics Implementation TODO

## Backend (Django + DRF)

- [ ] 1. Add database indexes to AccessLog model (created_at, user_id)
- [ ] 2. Create analytics serializers in accounts/serializers.py
- [ ] 3. Create analytics views in accounts/views.py
- [ ] 4. Add URL routes in accounts/urls.py

### API Endpoints to create:
- [ ] GET /api/admin/analytics/overview - Overview cards data
- [ ] GET /api/admin/analytics/trends?range=30 - Daily usage trends
- [ ] GET /api/admin/analytics/systems - System rankings
- [ ] GET /api/admin/analytics/users - User breakdown

## Frontend (Next.js + TypeScript)

- [ ] 5. Create useAdminAnalytics hook (src/hooks/useAdminAnalytics.ts)
- [ ] 6. Create OverviewCards component (src/components/admin/analytics/OverviewCards.tsx)
- [ ] 7. Create AnalyticsCharts component (src/components/admin/analytics/AnalyticsCharts.tsx)
- [ ] 8. Create admin/analytics page (src/app/admin/analytics/page.tsx)
- [ ] 9. Update admin homepage to show analytics overview

## Implementation Order:
1. Backend serializers and views
2. Backend URLs
3. Frontend hook
4. Frontend components
5. Frontend pages
6. Integration and testing
