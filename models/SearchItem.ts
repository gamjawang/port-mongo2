import mongoose, { Schema, Model } from "mongoose";

export interface ISearchItem {
  title: string;
  url: string;
  description: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const SearchItemSchema = new Schema<ISearchItem>(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const SearchItem: Model<ISearchItem> =
  mongoose.models.SearchItem ||
  mongoose.model<ISearchItem>("SearchItem", SearchItemSchema);

export default SearchItem;