import { Entity, Column, Index } from "typeorm";
import { BaseTable } from "../Table/BaseTable";

@Entity("user_auth")
export class UserAuth extends BaseTable {
  @Index()
  @Column({ type: "varchar", length: 15, unique: true })
  phone_number: string;

  @Column({ type: "varchar", length: 5, nullable: true })
  country_code: string;

  @Column({ type: "varchar", length: 10, nullable: true })
  otp_code: string;

  @Column({ type: "timestamp", nullable: true })
  otp_expires_at: Date;

  @Column({ type: "int", default: 0 })
  otp_attempts: number;

  @Column({ type: "boolean", default: false })
  otp_verified: boolean;

  @Column({ type: "timestamp", nullable: true })
  last_login_at: Date;

  @Column({ type: "varchar", length: 255, nullable: true })
  device_id: string;
}
