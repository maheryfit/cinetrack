export interface ListItem {
    tmdb_id: number;
    title: string;
    poster_path: string | null;
    order: number;
}

export interface CreateListDTO {
    title: string;
    description?: string;
    is_public?: boolean;
}

export interface ReorderItemsDTO {
    items: Array<{ tmdb_id: number; order: number }>;
}