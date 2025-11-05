import { IsEnum, IsString, IsNotEmpty } from 'class-validator';

export enum SocialProvider {
  GOOGLE = 'google',
  FACEBOOK = 'facebook',
}

export enum UserType {
  PLANNER = 'planner',
  VENDOR = 'vendor',
}

export class SocialLoginDto {
  @IsEnum(SocialProvider)
  @IsNotEmpty()
  provider: SocialProvider;

  @IsString()
  @IsNotEmpty()
  accessToken: string;

  @IsEnum(UserType)
  @IsNotEmpty()
  userType: UserType;
}