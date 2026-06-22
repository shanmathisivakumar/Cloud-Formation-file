import { Entity, Column, ManyToOne, JoinColumn, Index } from "typeorm";
import { BaseTable } from "../BaseTable";
import { user } from "../Admin/user";

@Entity()
export class customer extends BaseTable {
  @Column({ type: "text" })
  name: string;

  @Column({ type: "text" })
  password: string;

  @Column({ type: "text", nullable: true })
  api_key: string;

  @Column({ type: "uuid", nullable: true })
  @Index()
  agent_customer_mapping_id: string;

  @Column({ type: "text", nullable: true })
  workspace_name: string;

  @Column({ type: "text", nullable: true })
  organization: string;

  @Column({ type: "text", unique: true })
  email: string;

  @ManyToOne(() => user, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "user_id" })
  user: user;

  @Column({ type: "uuid", nullable: true })
  @Index()
  user_id: string;

  @Column({ type: "text", nullable: true })
  from_numbers?: string; // will store "12345,67890,112233"

}