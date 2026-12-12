import { isValidObjectId, Schema, model, models, type Model } from 'mongoose';

export const FILE_ASSET_CATEGORIES = [
  'resume',
  'profile-image',
  'portfolio-image',
  'document',
] as const;

export const FILE_ASSET_OWNER_TYPES = ['profile', 'project'] as const;

export type FileAssetCategory = (typeof FILE_ASSET_CATEGORIES)[number];
export type FileAssetOwnerType = (typeof FILE_ASSET_OWNER_TYPES)[number];

export interface FileAssetDocument {
  key: string;
  originalName: string;
  contentType: string;
  size: number;
  category: FileAssetCategory;
  isCurrent: boolean;
  ownerType: FileAssetOwnerType;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

const FileAssetSchema = new Schema<FileAssetDocument>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 1024,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    contentType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    size: {
      type: Number,
      required: true,
      min: [1, 'File size must be positive'],
      validate: {
        validator: Number.isInteger,
        message: 'File size must be an integer',
      },
    },
    category: {
      type: String,
      required: true,
      enum: FILE_ASSET_CATEGORIES,
    },
    isCurrent: {
      type: Boolean,
      default: true,
    },
    ownerType: {
      type: String,
      required: true,
      enum: FILE_ASSET_OWNER_TYPES,
    },
    ownerId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      validate: {
        validator: function (this: FileAssetDocument, value: string) {
          if (this.category === 'portfolio-image') {
            return this.ownerType === 'project' && isValidObjectId(value);
          }

          if (this.category === 'resume' || this.category === 'profile-image') {
            return this.ownerType === 'profile' && value === 'profile';
          }

          return true;
        },
        message: 'Invalid owner for file category',
      },
    },
  },
  { timestamps: true }
);

FileAssetSchema.index(
  { ownerType: 1, ownerId: 1, category: 1 },
  {
    unique: true,
    name: 'unique_current_resume_per_profile_owner',
    partialFilterExpression: {
      category: 'resume',
      ownerType: 'profile',
      isCurrent: true,
    },
  }
);

FileAssetSchema.index(
  { category: 1, ownerId: 1, ownerType: 1 },
  {
    unique: true,
    name: 'unique_current_profile_image_per_profile_owner',
    partialFilterExpression: {
      category: 'profile-image',
      ownerType: 'profile',
      isCurrent: true,
    },
  }
);

FileAssetSchema.index(
  { ownerId: 1, category: 1, ownerType: 1 },
  {
    unique: true,
    name: 'unique_current_portfolio_image_per_project_owner',
    partialFilterExpression: {
      category: 'portfolio-image',
      ownerType: 'project',
      isCurrent: true,
    },
  }
);

export const FileAsset: Model<FileAssetDocument> =
  (models.FileAsset as Model<FileAssetDocument>) ||
  model<FileAssetDocument>('FileAsset', FileAssetSchema);
