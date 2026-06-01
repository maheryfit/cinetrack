import { Schema, model, Document } from 'mongoose';

const ThematicListSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    is_public: { type: Boolean, default: true },
    items: [{
        tmdb_id: { type: Number, required: true },
        title: { type: String, required: true },
        poster_path: { type: String, default: null },
        order: { type: Number, required: true },
    }],
}, { timestamps: true });

export interface IThematicList extends Document {
    user_id: string;
    title: string;
    description: string;
    is_public: boolean;
    items: Array<{ tmdb_id: number; title: string; poster_path: string | null; order: number }>;
}

export const ThematicList = model<IThematicList>('ThematicList', ThematicListSchema);