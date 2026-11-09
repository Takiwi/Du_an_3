import { Franchise } from '@domain/entities/franchise/franchise.entity';
import { FranchiseResponseDto } from '@presentation/dto/responses/franchiseResponse.dto';

export const franchiseMapper = (franchise: Franchise): FranchiseResponseDto => {
  return {
    id: franchise.getId().toString(),
    name: franchise.getName(),
    anime: franchise.getAnime().map((animeId) => animeId.toString()),
  };
};
