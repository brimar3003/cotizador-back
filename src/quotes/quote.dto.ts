import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Max, Min } from 'class-validator';

export class QuoteDto {

  @ApiProperty({ example: 'AUTO' })
  @IsString()
  insuranceType!: string;

  @ApiProperty({ example: 'PREMIUM' })
  @IsString()
  coverage!: string;

  @ApiProperty({ example: 35, minimum: 18, maximum: 100 })
  @IsInt()
  @Min(18)
  @Max(100)
  age!: number;

  @ApiProperty({ example: 'EC-AZUAY' })
  @IsString() location!: string;

}
