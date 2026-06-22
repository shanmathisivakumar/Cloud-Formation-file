import { AuditLogIdentity } from "@Helper/AuditLog.decorators";
import { Entity, Column } from "typeorm";
import { BaseTable } from "../BaseTable";

@Entity()
export class supervisor_location extends BaseTable {

  @AuditLogIdentity()
  @Column()
  supervisor_id: string;   // FK → users.id

  @Column()
  location_id: string;     // FK → location.id

}
