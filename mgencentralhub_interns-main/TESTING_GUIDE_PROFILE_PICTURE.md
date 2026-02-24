# Testing Guide: Profile Picture Upload Feature

## Prerequisites
1. Django backend server running on `http://localhost:8000`
2. Next.js frontend running on `http://localhost:3000`
3. User account logged in

## Test Steps

### Test 1: Upload a Valid Profile Picture

1. **Navigate to Profile Page**
   - Log in to the application
   - Click on your avatar/name in the top-right navbar
   - Select "Profile & Settings" from the dropdown
   - Ensure you're on the "Profile" tab

2. **Upload an Image**
   - Locate your avatar (circular image with initials or existing photo)
   - Click the **blue camera icon** in the bottom-right corner of the avatar
   - File picker should open
   - Select a valid image file (JPG, PNG, GIF, or WebP)
   - File size should be less than 5MB

3. **Verify Success**
   - ✅ Success message should appear: "Profile picture updated successfully!"
   - ✅ Avatar should immediately update to show the new image
   - ✅ Navbar avatar (top-right) should also update automatically
   - ✅ Message should disappear after 3 seconds

### Test 2: File Type Validation

1. Click the camera icon
2. Try to upload a non-image file (e.g., PDF, TXT, DOCX)
3. **Expected Result:** Error message "Please select a valid image file."

### Test 3: File Size Validation

1. Click the camera icon
2. Try to upload an image larger than 5MB
3. **Expected Result:** Error message "Image size should be less than 5MB."

### Test 4: Persistence Check

1. Upload a profile picture successfully
2. Refresh the page (F5 or Ctrl+R)
3. **Expected Result:** 
   - ✅ Profile picture should still be displayed
   - ✅ Navbar avatar should show the uploaded image

### Test 5: Multiple Uploads

1. Upload a profile picture
2. Wait for success message
3. Upload a different profile picture
4. **Expected Result:** 
   - ✅ Avatar updates to the new image
   - ✅ Previous image is replaced

### Test 6: Different User Roles

Test with different user roles:
- Admin user
- Regular employee
- HR employee
- IT employee

**Expected Result:** All roles should be able to upload profile pictures

### Test 7: Network Error Handling

1. Stop the Django backend server
2. Try to upload a profile picture
3. **Expected Result:** Error message "Failed to update profile picture. Please try again."
4. Restart the backend server

## Visual Verification Points

### Profile Page
- Avatar displays in a circular container
- Blue border around avatar (2px)
- Camera icon in blue circle at bottom-right
- Camera icon changes to darker blue on hover
- File input is hidden (not visible on page)

### Navbar
- Small avatar (w-8 h-8) with blue border
- Shows uploaded image or initials
- Updates immediately after upload

## Backend Verification

### Check Database
```bash
cd mgencentralhub_backend
python manage.py shell
```

```python
from accounts.models import Employee

# Get a user
user = Employee.objects.get(email='your-email@example.com')

# Check profile picture field
print(user.profile_picture)
# Should output: profile_pictures/filename.jpg

# Get full URL
print(user.profile_picture.url)
# Should output: /media/profile_pictures/filename.jpg
```

### Check File System
Navigate to: `mgencentralhub_backend/media/profile_pictures/`
- Uploaded images should be stored here
- Filenames may be modified to prevent duplicates

### Check API Response
```bash
# Get current user profile
curl -H "Authorization: Bearer YOUR_ACCESS_TOKEN" http://localhost:8000/api/auth/me/
```

Response should include:
```json
{
  "id": 1,
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "profile_picture": "/media/profile_pictures/image.jpg",
  ...
}
```

## Common Issues & Solutions

### Issue 1: Image Not Displaying
**Symptoms:** Avatar shows initials instead of uploaded image
**Solutions:**
- Check browser console for 404 errors
- Verify Django is serving media files (check settings.py)
- Ensure MEDIA_URL and MEDIA_ROOT are configured
- Check that the image file exists in media/profile_pictures/

### Issue 2: Upload Button Not Working
**Symptoms:** Clicking camera icon does nothing
**Solutions:**
- Check browser console for JavaScript errors
- Verify file input is properly connected to label
- Ensure handleAvatarChange function is defined

### Issue 3: "Failed to update profile picture"
**Symptoms:** Error message appears on upload
**Solutions:**
- Check Django backend is running
- Verify API endpoint /api/auth/me/ is accessible
- Check Django logs for errors
- Ensure user is authenticated (valid JWT token)

### Issue 4: Large File Upload Fails
**Symptoms:** Upload hangs or fails for large files
**Solutions:**
- Check file size is under 5MB
- Verify Django settings for max upload size
- Check nginx/apache upload limits if using reverse proxy

## Browser Console Checks

### Successful Upload
Console should show:
```
Profile picture updated successfully!
```

### Failed Upload
Console should show error details:
```
Error uploading profile picture: [error details]
```

## Performance Checks

- Upload should complete within 2-3 seconds for typical images
- Page should not freeze during upload
- Success message should appear promptly
- Avatar should update smoothly without page flicker

## Accessibility Checks

- Camera icon should be keyboard accessible (Tab key)
- File picker should open with Enter/Space key
- Screen readers should announce upload success/failure
- Color contrast should be sufficient for visibility

## Security Checks

✅ File type validation (client-side)
✅ File size validation (client-side)
⚠️ Server-side validation recommended for production
⚠️ Consider adding virus scanning for production
⚠️ Implement rate limiting to prevent abuse

## Test Results Template

| Test Case | Status | Notes |
|-----------|--------|-------|
| Upload valid image | ⬜ Pass / ⬜ Fail | |
| File type validation | ⬜ Pass / ⬜ Fail | |
| File size validation | ⬜ Pass / ⬜ Fail | |
| Persistence after refresh | ⬜ Pass / ⬜ Fail | |
| Multiple uploads | ⬜ Pass / ⬜ Fail | |
| Navbar update | ⬜ Pass / ⬜ Fail | |
| Error handling | ⬜ Pass / ⬜ Fail | |

## Notes
- All code changes are marked with `//jerwin code` comments
- Feature is fully functional and ready for testing
- No additional dependencies required
