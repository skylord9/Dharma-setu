import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './Icon';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { useToast } from '../contexts/ToastContext';

interface ImageUploadProps {
    initialImage?: string;
    onImageUpload: (imageData: string) => void;
}

const MAX_FILE_SIZE_MB = 1;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_UPLOAD_DATA_URL_CHARS = 700000; // keep payload safely below backend JSON limit

const isHttpUrl = (str: string) => str.startsWith('http://') || str.startsWith('https://');
const isDataUrl = (str: string) => str.startsWith('data:image');


export const ImageUpload = ({ initialImage, onImageUpload }: ImageUploadProps) => {
    const [preview, setPreview] = useState<string | null>(null);
    const [imageUrlInput, setImageUrlInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { addToast } = useToast();

    const compressImageIfNeeded = async (file: File): Promise<string> => {
        const fileDataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = () => reject(new Error('Failed to read image'));
            reader.readAsDataURL(file);
        });

        // If already safe size, keep original fidelity.
        if (fileDataUrl.length <= MAX_UPLOAD_DATA_URL_CHARS) {
            return fileDataUrl;
        }

        const image = await new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('Failed to process image'));
            img.src = fileDataUrl;
        });

        const canvas = document.createElement('canvas');
        const maxDimension = 1200;
        const ratio = Math.min(1, maxDimension / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.floor(image.width * ratio));
        canvas.height = Math.max(1, Math.floor(image.height * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas not supported');
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

        let quality = 0.85;
        let output = canvas.toDataURL('image/jpeg', quality);
        while (output.length > MAX_UPLOAD_DATA_URL_CHARS && quality > 0.35) {
            quality -= 0.1;
            output = canvas.toDataURL('image/jpeg', quality);
        }

        if (output.length > MAX_UPLOAD_DATA_URL_CHARS) {
            throw new Error('Image is still too large after compression. Please choose a smaller image.');
        }
        return output;
    };

    useEffect(() => {
        if (initialImage) {
            if (isHttpUrl(initialImage)) {
                setImageUrlInput(initialImage);
                setPreview(initialImage);
            } else if (isDataUrl(initialImage)) {
                setImageUrlInput('');
                setPreview(initialImage);
            }
        } else {
            setPreview(null);
            setImageUrlInput('');
        }
    }, [initialImage]);
    
    useEffect(() => {
        const handler = setTimeout(() => {
            const url = imageUrlInput.trim();
            if (url && isHttpUrl(url)) {
                try {
                    new URL(url); // Validate syntax
                    setPreview(url);
                    onImageUpload(url);
                    if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                    }
                } catch (e) {
                    // Invalid URL syntax, but don't toast as user might still be typing.
                }
            } else if (url === '' && !isDataUrl(preview || '')) {
                // User cleared the URL input, so clear the preview and parent state
                setPreview(null);
                onImageUpload('');
            }
        }, 300); // 300ms debounce delay

        return () => {
            clearTimeout(handler);
        };
    }, [imageUrlInput, onImageUpload, preview]);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!ALLOWED_MIME_TYPES.includes(file.type)) {
                addToast(`Invalid file type. Please upload a JPG, PNG, or WebP image.`, 'error');
                return;
            }
            if (file.size > MAX_FILE_SIZE_BYTES) {
                addToast(`File is too large. Maximum size is ${MAX_FILE_SIZE_MB}MB.`, 'error');
                return;
            }

            setIsProcessing(true);
            try {
                const optimizedDataUrl = await compressImageIfNeeded(file);
                setPreview(optimizedDataUrl);
                onImageUpload(optimizedDataUrl);
                setImageUrlInput('');
                addToast('Image uploaded successfully.', 'success');
            } catch (error) {
                addToast(error instanceof Error ? error.message : 'Failed to process image.', 'error');
            } finally {
                setIsProcessing(false);
            }
        }
    };

    const handleImageError = () => {
        if (preview && preview !== PLACEHOLDER_IMAGE_URL) {
            setPreview(PLACEHOLDER_IMAGE_URL);
            addToast('The provided image URL could not be loaded.', 'error');
            onImageUpload(''); // Inform parent that the URL is invalid
        }
    };

    return (
        <div>
             <label className="block text-sm font-bold text-orange-800 mb-1">Image</label>
            <div
                className="w-full h-48 bg-amber-100 rounded-lg border-2 border-dashed border-orange-300 flex items-center justify-center cursor-pointer hover:border-orange-500 hover:bg-amber-200/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept={ALLOWED_MIME_TYPES.join(',')}
                />
                {preview ? (
                    <img src={preview} alt="Preview" onError={handleImageError} className="w-full h-full object-contain rounded-md p-1" />
                ) : (
                    <div className="text-center text-orange-700 pointer-events-none">
                        <Icon name="image" className="w-12 h-12 mx-auto" />
                        <p className="mt-2 text-sm">Click to upload or drag image</p>
                        <p className="text-xs text-orange-600/80">Max {MAX_FILE_SIZE_MB}MB, JPG/PNG/WEBP</p>
                    </div>
                )}
            </div>
            {isProcessing && <p className="text-xs text-orange-700 mt-2">Optimizing image for upload...</p>}
             <div className="text-center my-2 text-stone-500 font-semibold">OR</div>
            <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Paste an image URL"
                className="w-full p-3 rounded-lg border-2 border-orange-200 bg-white focus:ring-2 focus:ring-orange-500 focus:outline-none shadow-sm"
            />
            <p className="text-xs text-stone-500 mt-2">
                Tip: use a clear square image for best profile visibility.
            </p>
        </div>
    );
};
