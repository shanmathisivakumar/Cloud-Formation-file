import { ApiProperty } from "@nestjs/swagger";
import { Matches, IsBoolean, IsOptional, IsString } from "class-validator";
import { BaseModel } from "../Base.model";

export class AttendanceLeaveModel extends BaseModel {

  @IsString()
  @ApiProperty({ example: "" })
  user_id: string;

  @IsBoolean()
  @ApiProperty({ example: false })
  days_off: boolean;

  @IsBoolean()
  @ApiProperty({ example: false })
  leave: boolean;

  @IsOptional()
  @ApiProperty({ example: "string" })
  reason?: string;

  @Matches(/^\d{1,2}\.\d{6}$/, { message: "Latitude must be XX.XXXXXX" })
  @ApiProperty({ example: "" })
  latitude: string;

  @Matches(/^\d{1,3}\.\d{6}$/, { message: "Longitude must be XXX.XXXXXX" })
  @ApiProperty({ example: "" })
  longitude: string;
}
