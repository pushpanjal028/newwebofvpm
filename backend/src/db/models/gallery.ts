import mongoose, { type Document, type Model, type Types } from "mongoose";

export interface IGallery {
  title: string;
  imageUrl: string;
  category: string;
  uploadedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IGalleryDocument extends IGallery, Document {
  _id: Types.ObjectId;
}

const gallerySchema = new mongoose.Schema<IGalleryDocument>(
  {
    title: { type: String, required: true },
    imageUrl: { type: String, required: true },
    category: { type: String, default: "Events" },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

gallerySchema.index({ category: 1, createdAt: -1, _id: -1 });
gallerySchema.index({ createdAt: -1, _id: -1 });

export const Gallery: Model<IGalleryDocument> =
  (mongoose.models.Gallery as Model<IGalleryDocument>) ||
  mongoose.model<IGalleryDocument>("Gallery", gallerySchema);

export default Gallery;
