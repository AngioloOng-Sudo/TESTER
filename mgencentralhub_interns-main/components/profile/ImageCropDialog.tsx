//jerwin code
"use client";

import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

interface ImageCropDialogProps {
    open: boolean;
    imageSrc: string;
    onCropComplete: (croppedImage: Blob) => void;
    onClose: () => void;
}

interface CropArea {
    x: number;
    y: number;
    width: number;
    height: number;
}

export default function ImageCropDialog({
    open,
    imageSrc,
    onCropComplete,
    onClose,
}: ImageCropDialogProps) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<CropArea | null>(null);

    const onCropChange = (location: { x: number; y: number }) => {
        setCrop(location);
    };

    const onZoomChange = (zoom: number) => {
        setZoom(zoom);
    };

    const onCropCompleteHandler = useCallback(
        (croppedArea: CropArea, croppedAreaPixels: CropArea) => {
            setCroppedAreaPixels(croppedAreaPixels);
        },
        []
    );

    const createCroppedImage = async () => {
        if (!croppedAreaPixels) return;

        try {
            const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels);
            onCropComplete(croppedImage);
        } catch (error) {
            console.error("Error cropping image:", error);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            {/* UPDATED: Added responsive width and padding */}
            <DialogContent className="sm:max-w-2xl w-[95%] p-4 sm:p-6">
                <DialogHeader>
                    {/* UPDATED: Centered title on mobile */}
                    <DialogTitle className="text-center sm:text-left">Crop Profile Picture</DialogTitle>
                </DialogHeader>

                {/* UPDATED: Responsive height (h-64 on mobile, h-96 on desktop) */}
                <div className="relative h-64 sm:h-96 w-full bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                    <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        aspect={1}
                        cropShape="round"
                        showGrid={false}
                        onCropChange={onCropChange}
                        onZoomChange={onZoomChange}
                        onCropComplete={onCropCompleteHandler}
                    />
                </div>

                <div className="space-y-2 py-2">
                    <label className="text-sm font-medium">Zoom</label>
                    <Slider
                        value={[zoom]}
                        min={1}
                        max={3}
                        step={0.1}
                        onValueChange={(value) => setZoom(value[0])}
                        className="w-full"
                    />
                </div>

                {/* UPDATED: Footer buttons stack on mobile, row on desktop */}
                <DialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-0">
                    <Button 
                        variant="cancel" 
                        onClick={onClose}
                        className="w-full sm:w-auto mt-2 sm:mt-0"
                    >
                        Cancel
                    </Button>
                    <Button 
                        onClick={createCroppedImage} 
                        className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 dark:text-white"
                    >
                        Crop & Upload
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// Helper function to create cropped image
async function getCroppedImg(imageSrc: string, crop: CropArea): Promise<Blob> {
    const image = await createImage(imageSrc);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) {
        throw new Error("No 2d context");
    }

    // Set canvas size to match the crop area
    canvas.width = crop.width;
    canvas.height = crop.height;

    // Draw the cropped image
    ctx.drawImage(
        image,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        crop.width,
        crop.height
    );

    // Convert canvas to blob
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob) {
                reject(new Error("Canvas is empty"));
                return;
            }
            resolve(blob);
        }, "image/jpeg", 0.95);
    });
}

// Helper function to create image element
function createImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener("load", () => resolve(image));
        image.addEventListener("error", (error) => reject(error));
        image.setAttribute("crossOrigin", "anonymous");
        image.src = url;
    });
}
//jerwin code end