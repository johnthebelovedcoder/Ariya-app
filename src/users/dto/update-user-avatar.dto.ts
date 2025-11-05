import { IsString, IsOptional } from 'class-validator';

export class UpdateUserAvatarDto {
  @IsString()
  avatarUrl: string;
}