import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, UploadCloud, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

type ImageUploaderProps = {
  onImageUploaded: (imageUrl: string) => void;
  currentImage?: string | null;
  type?: 'team' | 'tutor' | string;
  disabled?: boolean;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageUploaded,
  currentImage,
  type = 'general',
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentImage ?? null);

  const chooseFile = () => inputRef.current?.click();

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Choose a JPG, PNG, WebP or GIF image.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error('The image must be 5 MB or smaller.');
      return;
    }

    if (type === 'tutor' && !user) {
      toast.error('Sign in before uploading an instructor profile image.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);
    setIsUploading(true);

    try {
      const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
      const folder = type === 'team' ? 'team-members' : type === 'tutor' ? 'tutors/' + user!.id : type === 'course' ? 'courses' : 'resources';
      const objectPath = folder + '/' + crypto.randomUUID() + '.' + extension;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(objectPath, file, {
          cacheControl: '3600',
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('images').getPublicUrl(objectPath);
      if (!data.publicUrl) throw new Error('The uploaded image URL was not returned.');

      setPreview(data.publicUrl);
      onImageUploaded(data.publicUrl);
      URL.revokeObjectURL(previewUrl);
      toast.success('Image uploaded.');
    } catch (error) {
      URL.revokeObjectURL(previewUrl);
      setPreview(currentImage ?? null);
      const message = error instanceof Error ? error.message : 'Upload failed. Please try again.';
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  };

  const clearPreview = () => {
    setPreview(null);
    onImageUploaded('');
  };

  return (
    <div className="space-y-3">
      {preview ? (
        <div className="relative w-fit max-w-full overflow-hidden rounded-xl border border-border bg-subtle">
          <img src={preview} alt="Selected upload preview" className="max-h-56 max-w-full object-contain" />
          {!disabled && !isUploading && (
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute right-2 top-2 h-8 w-8"
              onClick={clearPreview}
              aria-label="Remove selected image"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ) : (
        <div className="flex min-h-32 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-subtle px-4 py-6 text-center">
          <ImagePlus className="h-7 w-7 text-secondary" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-foreground">No image selected</p>
          <p className="mt-1 text-xs text-muted-foreground">JPG, PNG, WebP or GIF · up to 5 MB</p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={handleFileChange}
        disabled={disabled || isUploading}
        aria-label="Choose an image to upload"
      />

      <Button
        type="button"
        variant="outline"
        onClick={chooseFile}
        disabled={disabled || isUploading}
        className="gap-2"
      >
        {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
        {isUploading ? 'Uploading…' : preview ? 'Replace image' : 'Choose image'}
      </Button>
    </div>
  );
};

export default ImageUploader;
