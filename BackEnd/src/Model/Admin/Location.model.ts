import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber } from "class-validator";
import { BaseModel } from "../Base.model";

export class LocationModel extends BaseModel {

  @IsNotEmpty({ message: 'Location name is required' })
  @ApiProperty({ required: true })
  @Type(() => String)
  name: string;

  @IsNotEmpty({ message: 'Latitude is required' })
  @ApiProperty({ required: true, description: 'Latitude value' })
  @Type(() => Number)
  @IsNumber({}, { message: 'Latitude must be a number' })
  latitude: number;

  @IsNotEmpty({ message: 'Longitude is required' })
  @ApiProperty({ required: true, description: 'Longitude value' })
  @Type(() => Number)
  @IsNumber({}, { message: 'Longitude must be a number' })
  longitude: number;

  @IsNotEmpty({ message: 'Radius is required' })
  @ApiProperty({ required: true, description: 'Radius in KM' })
  @Type(() => Number)
  @IsNumber({}, { message: 'Radius must be a number' })
  radius_km: number;

  @ApiProperty({ required: false })
  @Type(() => String)
  description?: string;  // Optional field if you want

}
