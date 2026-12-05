import type { Photo } from '@capacitor/camera';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { isPlatform } from '@ionic/react';
import { useState, useEffect } from 'react';

function fileNameFromPath(filepath: string): string {
  return filepath.slice(filepath.lastIndexOf('/') + 1);
}

function asImageSrc(data: string): string {
  return data.startsWith('data:') ? data : `data:image/jpeg;base64,${data}`;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Photo data was not a string'));
      }
    };
    reader.readAsDataURL(blob);
  });
}

async function readAsImageSrc(filepath: string): Promise<string> {
  const file = await Filesystem.readFile({
    path: fileNameFromPath(filepath),
    directory: Directory.Data,
  });
  if (typeof file.data !== 'string') {
    return blobToDataUrl(file.data);
  }
  return asImageSrc(file.data);
}

function persistPhotos(photos: UserPhoto[]): Promise<void> {
  return Preferences.set({
    key: 'photos',
    value: JSON.stringify(photos.map((photo) => ({ filepath: photo.filepath }))),
  });
}

export function usePhotoGallery(): {
  addNewToGallery: () => Promise<void>;
  // CHANGE: Add `deletePhoto()` to the return type
  deletePhoto: (photo: UserPhoto) => Promise<void>;
  photos: UserPhoto[];
} {
  const [photos, setPhotos] = useState<UserPhoto[]>([]);

  const PHOTO_STORAGE = 'photos';

  useEffect(() => {
    const loadSaved = async () => {
      const { value: photoList } = await Preferences.get({ key: PHOTO_STORAGE });
      const photosInPreferences = (photoList ? JSON.parse(photoList) : []) as UserPhoto[];

      // Rebuild a displayable image from the saved file. Live reload serves the
      // page from Vite, so Capacitor.convertFileSrc() URLs cannot be loaded.
      for (const photo of photosInPreferences) {
        try {
          photo.webviewPath = await readAsImageSrc(photo.filepath);
        } catch {
          photo.webviewPath = undefined;
        }
      }

      setPhotos(photosInPreferences);
    };

    loadSaved();
  }, []);

  const addNewToGallery = async () => {
    // Take a photo
    const capturedPhoto = await Camera.getPhoto({
      resultType: CameraResultType.Uri, // file-based data; provides best performance
      source: CameraSource.Camera, // automatically take a new photo with the camera
      quality: 100, // highest quality (0 to 100)
    });

    const fileName = new Date().getTime() + '.jpeg';
    // Save the picture and add it to photo collection
    const savedImageFile = await savePicture(capturedPhoto, fileName);

    const newPhotos = [savedImageFile, ...photos];
    setPhotos(newPhotos);

    await persistPhotos(newPhotos);
  };

  const savePicture = async (photo: Photo, fileName: string): Promise<UserPhoto> => {
    let base64Data: string | Blob;
    // "hybrid" will detect mobile - iOS or Android
    if (isPlatform('hybrid')) {
      const file = await Filesystem.readFile({
        path: photo.path!,
      });
      base64Data = file.data;
    } else {
      base64Data = await base64FromPath(photo.webPath!);
    }

    const savedFile = await Filesystem.writeFile({
      path: fileName,
      data: base64Data,
      directory: Directory.Data,
    });

    if (isPlatform('hybrid')) {
      const webviewPath = typeof base64Data === 'string' ? asImageSrc(base64Data) : await blobToDataUrl(base64Data);
      return {
        filepath: savedFile.uri,
        webviewPath,
      };
    } else {
      // Use webPath to display the new image instead of base64 since it's
      // already loaded into memory
      return {
        filepath: fileName,
        webviewPath: photo.webPath,
      };
    }
  };

  const base64FromPath = async (path: string): Promise<string> => {
    const response = await fetch(path);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject('method did not return a string');
        }
      };
      reader.readAsDataURL(blob);
    });
  };

  // CHANGE: Add `deletePhoto()` method
  const deletePhoto = async (photo: UserPhoto) => {
    // Remove this photo from the Photos reference data array
    const newPhotos = photos.filter((p) => p.filepath !== photo.filepath);

    // Update photos array cache by overwriting the existing photo array
    await persistPhotos(newPhotos);

    // Delete photo file from filesystem
    const filename = fileNameFromPath(photo.filepath);
    await Filesystem.deleteFile({
      path: filename,
      directory: Directory.Data,
    });

    setPhotos(newPhotos);
  };


  return {
    addNewToGallery,
     // CHANGE: Add `deletePhoto()` to the return statement
    deletePhoto,
    photos,
  };
}

export interface UserPhoto {
  filepath: string;
  webviewPath?: string;
}
