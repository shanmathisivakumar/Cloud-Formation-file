import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsUUID, Min } from "class-validator";

export class UpdateCreditModel {
  @ApiProperty({
    description: "Customer ID linked to the credit record",
    example: "c7f2d5d2-5e89-41a0-bcc7-3df2a601a1b1",
  })
  @IsUUID()
  @IsNotEmpty({ message: "Customer ID is required" })
  customer_id: string;

  @ApiProperty({
    description: "Total credits to set for this customer (0 or more)",
    example: 500,
  })
  @Type(() => Number)
  @IsNumber({}, { message: "Amount must be a valid number" })
  @Min(0, { message: "Amount must not be less than 0" }) // ✅ changed from 1 → 0
  amount: number;
}
