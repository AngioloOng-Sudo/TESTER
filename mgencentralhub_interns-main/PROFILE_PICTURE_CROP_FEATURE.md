# Profile Picture Crop Feature

## Overview
Added an image cropping feature to the profile picture upload functionality. Users can now crop their profile pictures before uploading them to ensure the perfect framing.

## Changes Made

### 1. Installed Dependencies
```bash
npm install react-easy-crop
```

### 2. Created ImageCropDialog Component
**File**: `components/profile/ImageCropDialog.tsx`

This is a reusable dialog component that provides:
- ✅ Interactive image cropping with drag and zoom
- ✅ Circular crop preview (perfect for profile pictures)
- ✅ Zoom slider (1x to 3x)
- ✅ Crop & Upload button
- ✅ Cancel button to close without uploading

**Key Features:**
- Uses `react-easy-crop` for smooth cropping experience
- Circular crop shape for profile pictures
- Zoom control with slider
- Converts cropped area to Blob for upload
- Clean, modern UI with dark mode support

### 3. Updated ProfileSettings Component
**File**: `components/profile/ProfileSettings.tsx`

#### Added Imports (Lines 10-12)
```tsx
//jerwin code
import ImageCropDialog from "@/components/profile/ImageCropDialog";
//jerwin code end
```

#### Added State Variables (Lines 34-36)
```tsx
//jerwin code
// State for image crop dialog
const [cropDialogOpen, setCropDialogOpen] = useState(false);
const [imageToCrop, setImageToCrop] = useState("");
//jerwin code end
```

#### Modified handleAvatarChange Function (Lines 117-146)
**Before**: Uploaded image directly to server  
**After**: Opens crop dialog for user to crop first

```tsx
//jerwin code
// Handler for avatar/profile picture change - now opens crop dialog
const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  // Validate file type
  if (!file.type.startsWith('image/')) {
    setSuccessMessage("Please select a valid image file.");
    setTimeout(() => setSuccessMessage(""), 3000);
    return;
  }

  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    setSuccessMessage("Image size should be less than 5MB.");
    setTimeout(() => setSuccessMessage(""), 3000);
    return;
  }

  // Create preview URL and open crop dialog
  const reader = new FileReader();
  reader.onload = () => {
    setImageToCrop(reader.result as string);
    setCropDialogOpen(true);
  };
  reader.readAsDataURL(file);
  
  // Reset the input so the same file can be selected again
  e.target.value = "";
};
//jerwin code end
```

#### Added handleCroppedImage Function (Lines 148-172)
Handles the upload of the cropped image:

```tsx
//jerwin code
// Handler for cropped image upload
const handleCroppedImage = async (croppedImageBlob: Blob) => {
  try {
    setIsLoading(true);
    setCropDialogOpen(false);

    // Create FormData for file upload
    const formData = new FormData();
    formData.append('profile_picture', croppedImageBlob, 'profile.jpg');

    // Upload to backend
    await api.patch("/auth/me/", formData);

    // Fetch updated user data
    const response = await api.get("/auth/me/");
    const user = response.data;

    // Update local state with new profile picture
    setFormData((prev) => ({
      ...prev,
      avatarSrc: user.profile_picture_url || "",
    }));

    // Notify Navbar
    window.dispatchEvent(new Event("user-profile-updated"));

    setSuccessMessage("Profile picture updated successfully!");
    setTimeout(() => setSuccessMessage(""), 3000);
  } catch (error) {
    console.error("Error uploading profile picture:", error);
    setSuccessMessage("Failed to update profile picture. Please try again.");
    setTimeout(() => setSuccessMessage(""), 3000);
  } finally {
    setIsLoading(false);
    setImageToCrop("");
  }
};
//jerwin code end
```

#### Added ImageCropDialog to JSX (Lines 453-460)
```tsx
{/*jerwin code*/}
{/* Image Crop Dialog */}
<ImageCropDialog
  open={cropDialogOpen}
  imageSrc={imageToCrop}
  onCropComplete={handleCroppedImage}
  onClose={() => setCropDialogOpen(false)}
/>
{/*jerwin code end*/}
```

## User Flow

### Before (Old Flow)
1. Click camera icon
2. Select image
3. Image uploads immediately
4. ❌ No control over framing

### After (New Flow with Crop)
1. Click camera icon
2. Select image
3. ✅ **Crop dialog opens**
4. ✅ **Drag to reposition image**
5. ✅ **Use slider to zoom in/out**
6. ✅ **Preview circular crop**
7. Click "Crop & Upload" or "Cancel"
8. Image uploads with perfect framing

## Features

### Image Cropping Dialog
- **Circular Crop Area**: Perfect for profile pictures
- **Drag to Reposition**: Click and drag the image to frame it perfectly
- **Zoom Control**: Slider to zoom from 1x to 3x
- **Live Preview**: See exactly how your cropped image will look
- **Responsive**: Works on all screen sizes
- **Dark Mode Support**: Matches your theme preference

### Validation (Still Applied)
- ✅ File type validation (images only)
- ✅ File size validation (max 5MB)
- ✅ Error messages for invalid files

## Technical Details

### Image Processing
1. **File Selection**: User selects an image file
2. **FileReader**: Converts file to base64 data URL
3. **Crop Dialog**: User crops the image
4. **Canvas API**: Extracts cropped pixels
5. **Blob Conversion**: Converts to JPEG blob (95% quality)
6. **Upload**: Sends cropped blob to backend

### Performance
- Cropping happens client-side (no server load)
- High-quality JPEG output (95% quality)
- Efficient canvas rendering
- Minimal memory footprint

## Testing Instructions

1. **Navigate to Profile Settings**
2. **Click the camera icon** on your profile picture
3. **Select an image** from your computer
4. **Crop Dialog Should Open** with your image
5. **Try dragging** the image to reposition
6. **Try the zoom slider** to zoom in/out
7. **Click "Crop & Upload"** to save
8. **Verify** the cropped image appears in your profile
9. **Check Navbar** to ensure it updates there too

### Test Scenarios
- ✅ Upload a landscape image and crop to square
- ✅ Upload a portrait image and crop to square
- ✅ Zoom in to focus on face
- ✅ Cancel crop dialog (should not upload)
- ✅ Try uploading non-image file (should show error)
- ✅ Try uploading large file >5MB (should show error)

## Files Modified
- ✅ `components/profile/ImageCropDialog.tsx` - New component
- ✅ `components/profile/ProfileSettings.tsx` - Integrated crop feature
- ✅ `package.json` - Added react-easy-crop dependency

## Dependencies Added
- `react-easy-crop` - Image cropping library

## Benefits
1. **Better Profile Pictures**: Users can frame their photos perfectly
2. **Professional Look**: Circular crop ensures consistent appearance
3. **User Control**: Users have full control over their image
4. **Better UX**: Interactive and intuitive cropping interface
5. **Reduced Uploads**: Users crop before uploading (saves bandwidth)

## Future Enhancements (Optional)
- Add rotation controls
- Add filters or adjustments
- Support different aspect ratios
- Add preset zoom levels
- Add undo/redo functionality
