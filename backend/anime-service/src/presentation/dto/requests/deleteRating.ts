import { OmitType } from '@nestjs/swagger';
import { RatingIncreaseDto } from './ratingIncrease.dto';

export class DeleteRating extends OmitType(RatingIncreaseDto, ['score']) {}
