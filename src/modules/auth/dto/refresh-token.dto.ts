import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({
    description: 'The refresh token received during login',
    example: 'e0b5f0a0b5f0a0b5f0a0b5f0a0b5f0a0b5f0a0b5f0a0b5f0a0b5f0a0b5f0a0b5',
  })
  @IsString()
  @IsNotEmpty()
  refresh_token: string;
}
