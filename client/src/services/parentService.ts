import api from "./api";
import type { User } from "../types/models";

export const getChildrenForParent = async (
    parentId: number
): Promise<User[]> => {
    const response = await api.get(`/users/${parentId}/children`);
    return response.data;
};
