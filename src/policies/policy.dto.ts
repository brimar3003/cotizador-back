import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class PolicyDto {

  @ApiProperty()
  @IsUUID()
  quoteId!: string;

}
