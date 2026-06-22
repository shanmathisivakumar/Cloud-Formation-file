import { Entity, Column, ManyToOne, JoinColumn, Index } from "typeorm";
import { BaseTable } from "../BaseTable";
import { user } from "../Admin/user";

@Entity()
export class attendance_leave extends BaseTable {

  @ManyToOne(() => user, { onDelete: "CASCADE", nullable: true })
  @JoinColumn({ name: "user_id" })
  user: user;

  @Column({ type: "uuid", nullable: true })
  @Index()
  user_id: string;

  @Column({ type: "boolean", default: false })
  days_off: boolean;

  @Column({ type: "boolean", default: false })
  leave: boolean;

  @Column({ type: "text", nullable: true })
  reason: string;

  @Column({ type: "text", default: "present" })
  status_user: string;

 @Column({ type: "decimal", precision: 9, scale: 6, nullable: true })
latitude: string;

@Column({ type: "decimal", precision: 9, scale: 6, nullable: true })
longitude: string;

  @Column({ type: "boolean", default: false })
  is_present: boolean;
}
