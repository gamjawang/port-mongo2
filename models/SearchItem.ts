import mongoose, { Schema, Model } from "mongoose";

export interface ISearchItem {
  title: string;
  url: string;
  description: string;
  slug?: string;
  content?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const SearchItemSchema = new Schema<ISearchItem>(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    slug: { type: String, trim: true, index: true },
    content: { type: String, default: "" },
  },
  { timestamps: true }
);

if (mongoose.models.SearchItem) {
  delete mongoose.models.SearchItem;
}

const SearchItem: Model<ISearchItem> = mongoose.model<ISearchItem>(
  "SearchItem",
  SearchItemSchema
);

export default SearchItem;