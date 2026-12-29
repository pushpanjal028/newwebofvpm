import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { IGalleryDocument } from "@/db/models/gallery";
import { ObjectId } from "@/helpers/common";
import { GALLERY_CONFIG } from "@/modules/gallery/utils/gallery.constant";
import {
  toGalleryPhotoDTO,
  toGalleryPhotoListDTO,
} from "@/modules/gallery/utils/gallery.dto";
import { GALLERY_CATEGORY } from "@/modules/gallery/utils/gallery.enum";
import { createGalleryPhotoSchema } from "@/modules/gallery/utils/gallery.validation";

describe("gallery.dto", () => {
  const photoId = ObjectId("507f1f77bcf86cd799439011");
  const uploaderId = ObjectId("507f1f77bcf86cd799439012");
  const now = new Date("2026-12-29T10:00:00.000Z");

  const mockPhoto = {
    _id: photoId,
    title: "Annual Press Meet",
    imageUrl: "uploads/annual-meet.jpg",
    category: GALLERY_CATEGORY.ASSEMBLIES,
    uploadedBy: uploaderId,
    createdAt: now,
    updatedAt: now,
  } as unknown as IGalleryDocument;

  it("maps GalleryPhotoDTO with id, _id, and stringified uploadedBy", () => {
    const dto = toGalleryPhotoDTO(mockPhoto);
    assert.deepEqual(dto, {
      id: "507f1f77bcf86cd799439011",
      _id: "507f1f77bcf86cd799439011",
      title: "Annual Press Meet",
      imageUrl: "uploads/annual-meet.jpg",
      category: GALLERY_CATEGORY.ASSEMBLIES,
      uploadedBy: "507f1f77bcf86cd799439012",
      createdAt: now,
      updatedAt: now,
    });
  });

  it("falls back to default category and omits uploadedBy when absent", () => {
    const dto = toGalleryPhotoDTO({
      ...mockPhoto,
      category: "",
      uploadedBy: undefined,
    } as unknown as IGalleryDocument);

    assert.equal(dto.category, GALLERY_CONFIG.DEFAULT_CATEGORY);
    assert.equal("uploadedBy" in dto, false);
  });

  it("maps lists of gallery photos", () => {
    const list = toGalleryPhotoListDTO([mockPhoto]);
    assert.equal(list.length, 1);
    assert.equal(list[0]?.id, "507f1f77bcf86cd799439011");
  });
});

describe("gallery.validation", () => {
  it("validates gallery photo creation payload", () => {
    const parsed = createGalleryPhotoSchema.parse({
      title: "  State Committee Meeting  ",
      imageUrl: " uploads/meeting.jpg ",
      category: "Events",
    });

    assert.deepEqual(parsed, {
      title: "State Committee Meeting",
      imageUrl: "uploads/meeting.jpg",
      category: "Events",
    });
  });

  it("rejects missing title or imageUrl", () => {
    assert.throws(() =>
      createGalleryPhotoSchema.parse({
        title: "",
        imageUrl: "uploads/meeting.jpg",
      }),
    );
    assert.throws(() =>
      createGalleryPhotoSchema.parse({
        title: "Meeting",
        imageUrl: "   ",
      }),
    );
  });
});
