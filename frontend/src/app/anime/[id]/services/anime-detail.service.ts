import { AnimeDetailDto } from "@/contracts/anime.contract";
import { animeControllerDetail } from "@/generated/anime/anime/anime";
import { mapAnimeDtoToDetail } from "@/libs/utils/anime-mapper.util";

export const animeDetailService = {
  getAnimeDetail: async (id: string): Promise<AnimeDetailDto | null> => {
    const res = await animeControllerDetail(id);
    if (!res?.data) return null;
    return mapAnimeDtoToDetail(res.data);
  },
};
