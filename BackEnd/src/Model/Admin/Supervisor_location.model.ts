import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty } from "class-validator";
import { BaseModel } from "../Base.model";

export class SupervisorLocationModel extends BaseModel {

  @IsNotEmpty({ message: 'Supervisor ID is required' })
  @ApiProperty({ required: true, description: 'ID of the supervisor' })
  @Type(() => String)
  supervisor_id: string;

  @IsNotEmpty({ message: 'Location ID is required' })
  @ApiProperty({ required: true, description: 'ID of the assigned location' })
  @Type(() => String)
  location_id: string;

}
