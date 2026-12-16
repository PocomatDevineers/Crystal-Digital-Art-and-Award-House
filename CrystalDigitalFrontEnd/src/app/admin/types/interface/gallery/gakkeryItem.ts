export interface GalleryItem {
  id: string;
  label: string;
  cat: string;
  imgUrl: string;
  imgPublicId?: string;
  imageFile?: File | null;
  linkedProductId?: string;
}
