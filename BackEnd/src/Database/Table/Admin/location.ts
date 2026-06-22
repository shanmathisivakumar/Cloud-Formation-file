import { AuditLogIdentity } from "@Helper/AuditLog.decorators";
import { Entity, Column } from "typeorm";
import { BaseTable } from "../BaseTable";

@Entity()
export class location extends BaseTable {

  @AuditLogIdentity()
  @Column()
  name: string;

  @Column("double precision")
  latitude: number;

  @Column("double precision")
  longitude: number;

  @Column("double precision")
  radius_km: number;

  @Column({ type: "boolean", default: true })
  status: boolean;


  @Column({ nullable: true })
  description: string;
  
}
