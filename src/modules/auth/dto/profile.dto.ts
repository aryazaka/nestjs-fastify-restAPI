import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ProfileDto {
  @ApiProperty({
    description: 'Name of the user',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Contact Number of the user',
    example: '+6281234567890',
  })
  @IsString()
  @IsNotEmpty()
  contactNumber: string;

  @ApiProperty({
    description: 'Address of the user',
    example: '123 Main St, Springfield',
  })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({
    description: 'Profile image URL of the user',
    example: 'https://example.com/profile.jpg',
  })
  @IsString()
  imgProfile: string;
}
