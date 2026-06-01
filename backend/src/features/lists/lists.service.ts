import { listsRepository } from './lists.repository';
import { CreateListDTO, ReorderItemsDTO } from './lists.types';

export const listsService = {
    async getLists(userId: string) {
        return listsRepository.findByUser(userId);
    },

    async createList(userId: string, data: CreateListDTO) {
        return listsRepository.create(userId, data);
    },

    async reorderItems(userId: string, listId: string, items: ReorderItemsDTO['items']) {
        return listsRepository.reorder(userId, listId, items);
    },

    async deleteList(userId: string, listId: string) {
        return listsRepository.delete(userId, listId);
    },
};