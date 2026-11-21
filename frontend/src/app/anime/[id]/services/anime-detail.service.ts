import { AnimeDetailDto } from "@/contracts/anime.contract";
import { getMockAnimeDetail } from "../data/animeDetail.mock";

export const animeDetailService = {
  getAnimeDetail: async (id: string): Promise<AnimeDetailDto> => {
    // Tạm thời sử dụng mock data chuẩn bị sẵn theo docs/backend-api-todo.md
    // Sau khi Backend hoàn thiện GET /api/v1/anime/:id, chuyển sang gọi axios/orval
    return Promise.resolve(getMockAnimeDetail(id));
  },
};
