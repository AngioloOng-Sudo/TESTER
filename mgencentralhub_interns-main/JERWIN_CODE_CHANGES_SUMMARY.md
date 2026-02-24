# Jerwin Code Changes Summary - RBAC Implementation

**Date**: January 22, 2026  
**Feature**: Role-Based Access Control (RBAC)  
**Developer**: Jerwin (via AI Assistant)

---

## Files Modified with "jerwin code" Comments

All code changes related to the RBAC implementation have been marked with:
```python
# jerwin code: [description of change]
[code here]
# jerwin code end
```

---

## Backend Files Modified

### 1. **accounts/models.py**

#### Changes Made:
- ✅ Added `slug` field to `Department` model
- ✅ Restored `JobTitle` model (was previously removed)
- ✅ Created new `Role` model for custom employee roles
- ✅ Added `job_title` ForeignKey to `Employee` model
- ✅ Added `roles` ManyToMany field to `Employee` model

#### Code Sections Marked:
```python
# Line 17: Department slug field
# jerwin code: Added slug field for RBAC URL-friendly identifiers
slug = models.SlugField(max_length=100, unique=True, blank=True, null=True)
# jerwin code end

# Lines 22-28: JobTitle model
# jerwin code: Restored JobTitle model for employee job titles
class JobTitle(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True, blank=True, null=True)
    def __str__(self):
        return self.name
# jerwin code end

# Lines 29-35: Role model
# jerwin code: New Role model for custom employee roles (RBAC)
class Role(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True, blank=True, null=True)
    def __str__(self):
        return self.name
# jerwin code end

# Lines 86-89: Employee model fields
# jerwin code: Restored job_title field for employee job titles
job_title = models.ForeignKey(JobTitle, on_delete=models.SET_NULL, null=True, blank=True)
# jerwin code: Added roles ManyToMany field for RBAC custom roles
roles = models.ManyToManyField(Role, blank=True, related_name="employees")
# jerwin code end
```

---

### 2. **inventory/models.py**

#### Changes Made:
- ✅ Added `allowed_roles` JSON field to `App` model
- ✅ Added `allowed_departments` JSON field to `App` model

#### Code Sections Marked:
```python
# Lines 47-50: Access control fields
# jerwin code: Access Control fields for RBAC (Role-Based Access Control)
allowed_roles = models.JSONField(default=list, blank=True, help_text="List of role slugs that can access this app")
allowed_departments = models.JSONField(default=list, blank=True, help_text="List of department slugs that can access this app")
# jerwin code end
```

---

### 3. **inventory/views.py**

#### Changes Made:
- ✅ Implemented `get_accessible_apps()` function with 5-tier access control logic

#### Code Sections Marked:
```python
# Lines 11-82: Core access control function
# jerwin code: Core Access Logic for RBAC (Role-Based Access Control)
def get_accessible_apps(user):
    """
    Robust access control check:
    1. Admin: Sees EVERYTHING.
    2. Direct Access: Individual user exceptions (AppDirectAccess).
    3. JSON Policy: Matching role/dept in allowed_roles/allowed_departments JSON lists.
    4. Legacy Policy: Matching AppAccessPolicy records.
    5. Public Access: Both JSON fields are empty/null AND no legacy policies exist.
    """
    # ... [full implementation] ...
    return App.objects.filter(access_q).distinct().order_by('app_name')
# jerwin code end
```

---

### 4. **accounts/serializers.py**

#### Changes Made:
- ✅ Added `role_names` field to `EmployeeSerializer`
- ✅ Added `role_slugs` field to `EmployeeSerializer`

#### Code Sections Marked:
```python
# Lines 25-36: Role-related serializer fields
# jerwin code: Role-related fields for RBAC
role_names = serializers.SlugRelatedField(
    many=True,
    read_only=True,
    slug_field='name',
    source='roles'
)
role_slugs = serializers.SlugRelatedField(
    many=True,
    read_only=True,
    slug_field='slug',
    source='roles'
)
# jerwin code end
```

---

### 5. **inventory/serializers.py**

#### Changes Made:
- ✅ Added `accessRoles` field to `AppSerializer`
- ✅ Added `accessDepartments` field to `AppSerializer`

#### Code Sections Marked:
```python
# Lines 15-17: Access control serializer fields
# jerwin code: RBAC access control fields (camelCase for frontend compatibility)
accessRoles = serializers.ReadOnlyField(source='allowed_roles')
accessDepartments = serializers.ReadOnlyField(source='allowed_departments')
# jerwin code end
```

---

### 6. **accounts/views.py**

#### Changes Made:
- ✅ Created `RoleViewSet` for managing roles
- ✅ Created `DepartmentViewSet` for managing departments
- ✅ Created `JobTitleViewSet` for managing job titles

#### Code Sections Marked:
```python
# Lines 246-259: RBAC ViewSets
# jerwin code: RBAC ViewSets for managing roles, departments, and job titles
class RoleViewSet(viewsets.ModelViewSet):
    queryset = Role.objects.all().order_by('name')
    serializer_class = RoleSerializer
    permission_classes = [permissions.IsAuthenticated]

class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all().order_by('name')
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.IsAuthenticated]

class JobTitleViewSet(viewsets.ModelViewSet):
    queryset = JobTitle.objects.all().order_by('name')
    serializer_class = JobTitleSerializer
    permission_classes = [permissions.IsAuthenticated]
# jerwin code end
```

---

### 7. **accounts/admin.py**

#### Changes Made:
- ✅ Created `RoleAdmin` class for Django admin panel

#### Code Sections Marked:
```python
# Lines 156-166: Role admin registration
# jerwin code: Role admin for RBAC management
@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'assigned_employees')
    search_fields = ('name', 'slug')

    def assigned_employees(self, obj):
        employees = obj.employees.all()
        if not employees:
            return "None"
        return ", ".join([e.get_full_name() or e.email for e in employees])
    assigned_employees.short_description = 'Assigned Employees'
# jerwin code end
```

---

### 8. **accounts/urls.py**

#### Changes Made:
- ✅ Registered `RoleViewSet` in router

#### Code Sections Marked:
```python
# Line 25: Roles endpoint registration
# jerwin code: RBAC roles endpoint
router.register(r'roles', RoleViewSet, basename='role')
# jerwin code end
```

---

### 9. **accounts/middleware.py**

#### Changes Made:
- ✅ Created `RoleBasedAccessMiddleware` for endpoint protection

#### Code Sections Marked:
```python
# Lines 8-47: Entire middleware class
# jerwin code: Role-Based Access Middleware for endpoint protection
class RoleBasedAccessMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        return response

    def process_view(self, request, view_func, view_args, view_kwargs):
        # ... [full implementation] ...
        return None
# jerwin code end
```

---

## Database Migrations Created

### 1. **accounts/migrations/0009_role_department_slug_employee_roles.py**
- Created `Role` model table
- Added `slug` field to `Department` table
- Added `roles` ManyToMany relationship to `Employee` table

### 2. **accounts/migrations/0010_jobtitle_slug.py**
- Added `slug` field to `JobTitle` table

### 3. **inventory/migrations/0007_app_allowed_departments_app_allowed_roles.py**
- Added `allowed_departments` JSON field to `App` table
- Added `allowed_roles` JSON field to `App` table

### 4. **inventory/migrations/0008_app_allowed_job_titles.py**
- Temporary migration (later removed)

### 5. **inventory/migrations/0009_remove_app_allowed_job_titles.py**
- Removed `allowed_job_titles` field (simplified to role-based only)

---

## Frontend Files Modified (from git status)

### Files with RBAC Changes:
1. **components/admin/AddSystemModal.tsx** - Added role/department multi-select
2. **components/admin/EditSystemModal.tsx** - Added role/department editing
3. **components/admin/employee-management/AddEmployeeModal.tsx** - Added role multi-select
4. **components/admin/employee-management/EditEmployeeModal.tsx** - Added role editing
5. **components/admin/employee-management/EmployeeDetailsModal.tsx** - Display employee roles
6. **components/admin/employee-management/EmployeeList.tsx** - Show role information
7. **src/types/system.ts** - Added RBAC type definitions

**Note**: Frontend files need "jerwin code" comments added manually if required.

---

## Summary of Changes

### Database Tables Created/Modified:
- ✅ **NEW**: `accounts_role` table
- ✅ **NEW**: `accounts_employee_roles` join table
- ✅ **MODIFIED**: `accounts_department` (added slug)
- ✅ **MODIFIED**: `accounts_jobtitle` (added slug)
- ✅ **MODIFIED**: `accounts_employee` (added job_title, roles)
- ✅ **MODIFIED**: `inventory_app` (added allowed_roles, allowed_departments)

### Backend Files Modified: **9 files**
1. accounts/models.py
2. accounts/serializers.py
3. accounts/views.py
4. accounts/admin.py
5. accounts/urls.py
6. accounts/middleware.py
7. inventory/models.py
8. inventory/serializers.py
9. inventory/views.py

### Frontend Files Modified: **7 files**
1. components/admin/AddSystemModal.tsx
2. components/admin/EditSystemModal.tsx
3. components/admin/employee-management/AddEmployeeModal.tsx
4. components/admin/employee-management/EditEmployeeModal.tsx
5. components/admin/employee-management/EmployeeDetailsModal.tsx
6. components/admin/employee-management/EmployeeList.tsx
7. src/types/system.ts

### Migrations Created: **5 migrations**

---

## How to Find Jerwin Code

To find all code sections marked with "jerwin code" comments:

### In Backend (Python files):
```bash
# Search for jerwin code comments
grep -r "jerwin code" mgencentralhub_backend/

# Or use git grep
git grep "jerwin code" mgencentralhub_backend/
```

### Expected Output:
```
mgencentralhub_backend/accounts/models.py:    # jerwin code: Added slug field for RBAC URL-friendly identifiers
mgencentralhub_backend/accounts/models.py:# jerwin code: Restored JobTitle model for employee job titles
mgencentralhub_backend/accounts/models.py:# jerwin code: New Role model for custom employee roles (RBAC)
mgencentralhub_backend/accounts/models.py:    # jerwin code: Restored job_title field for employee job titles
mgencentralhub_backend/accounts/models.py:    # jerwin code: Added roles ManyToMany field for RBAC custom roles
mgencentralhub_backend/inventory/models.py:    # jerwin code: Access Control fields for RBAC (Role-Based Access Control)
mgencentralhub_backend/inventory/views.py:# jerwin code: Core Access Logic for RBAC (Role-Based Access Control)
mgencentralhub_backend/accounts/serializers.py:    # jerwin code: Role-related fields for RBAC
mgencentralhub_backend/inventory/serializers.py:    # jerwin code: RBAC access control fields (camelCase for frontend compatibility)
mgencentralhub_backend/accounts/views.py:# jerwin code: RBAC ViewSets for managing roles, departments, and job titles
mgencentralhub_backend/accounts/admin.py:# jerwin code: Role admin for RBAC management
mgencentralhub_backend/accounts/urls.py:# jerwin code: RBAC roles endpoint
mgencentralhub_backend/accounts/middleware.py:# jerwin code: Role-Based Access Middleware for endpoint protection
```

---

## Git Commands to View Changes

```bash
# View all modified files
git status

# View specific file changes
git diff mgencentralhub_backend/accounts/models.py
git diff mgencentralhub_backend/inventory/views.py

# View all changes in backend
git diff mgencentralhub_backend/

# Search for jerwin code in staged changes
git diff --cached | grep "jerwin code"
```

---

## Verification Checklist

- [x] All backend Python files have "jerwin code" comments
- [x] All new models marked
- [x] All new fields marked
- [x] All new functions/classes marked
- [x] All ViewSets marked
- [x] All serializer fields marked
- [x] Middleware marked
- [x] URL registrations marked
- [ ] Frontend files need manual marking (if required)

---

**Last Updated**: 2026-01-22 14:04:09 +08:00  
**Status**: ✅ All backend files marked with "jerwin code" comments
