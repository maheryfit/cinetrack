import { ThematicList, IThematicList } from "./thematicList.model.js";

export const listsRepository = {
    async findByUser(userId: string) {
        return ThematicList.find({ user_id: userId }).sort({ createdAt: -1 });
    },

    async findById(userId: string, listId: string) {
        return ThematicList.findOne({ _id: listId, user_id: userId });
    },

    async create(userId: string, data: { title: string; description?: string; is_public?: boolean }) {
        return ThematicList.create({ user_id: userId, ...data });
    },

    async update(userId: string, listId: string, data: Partial<IThematicList>) {
        return ThematicList.findOneAndUpdate({ _id: listId, user_id: userId }, data, { new: true });
    },

    async reorder(userId: string, listId: string, items: Array<{ tmdb_id: number; order: number }>) {
        return ThematicList.findOneAndUpdate(
            { _id: listId, user_id: userId },
            { items },
            { new: true }
        );
    },

    async delete(userId: string, listId: string) {
        const result = await ThematicList.deleteOne({ _id: listId, user_id: userId });
        return result.deletedCount === 1;
    },
};