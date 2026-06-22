import { Injectable } from "@nestjs/common";
import { location } from "@Database/Table/Admin/location";
import { AuditLogService } from "@Service/Admin/AuditLog.service";
import { CacheService } from "@Service/Cache.service";
import { CacheEnum } from "@Helper/Enum/CacheEnum";
import { LogActionEnum } from "@Helper/Enum/AuditLogEnum";
import { LocationModel } from "@Model/Admin/Location.model";
import { ResponseEnum } from "@Helper/Enum/ResponseEnum";

@Injectable()
export class LocationService {
  constructor(
    private _AuditLogService: AuditLogService,
    private _CacheService: CacheService
  ) {}

  // -----------------------------------------
  // GET ALL
  // -----------------------------------------
  async GetAll() {
    const CacheData = await this._CacheService.Get(`${CacheEnum.Location}:*`);
    if (CacheData.length > 0) return CacheData;

    const list = await location.find();
    await this._CacheService.Store(`${CacheEnum.Location}`, list);
    return list;
  }

  // -----------------------------------------
  // GET BY ID
  // -----------------------------------------
  async GetById(Id: string) {
    const CacheData = await this._CacheService.Get(`${CacheEnum.Location}:${Id}`);
    if (CacheData.length > 0) return CacheData[0];

    const Data = await location.findOne({ where: { id: Id } });
    await this._CacheService.Store(`${CacheEnum.Location}:${Id}`, [Data]);
    return Data;
  }

  // -----------------------------------------
  // INSERT
  // -----------------------------------------
  async Insert(Data: LocationModel, UserId: string) {
    const newLocation = new location();
    newLocation.name = Data.name;
    newLocation.latitude = Data.latitude;
    newLocation.longitude = Data.longitude;
    newLocation.radius_km = Data.radius_km;
    newLocation.description = Data.description ?? null;
    newLocation.created_by_id = UserId;
    newLocation.created_on = new Date();

    const inserted = await location.save(newLocation);

    // Audit
    this._AuditLogService.AuditEmitEvent({
      PerformedType: location.name,
      ActionType: LogActionEnum.Insert,
      PrimaryId: [inserted.id],
    });

    // Refresh cache
    const list = await location.find();
    await this._CacheService.Store(`${CacheEnum.Location}`, list);

    return inserted;
  }

  // -----------------------------------------
  // UPDATE
  // -----------------------------------------
  async Update(Id: string, LocationData: LocationModel, UserId: string) {
    const existing = await location.findOne({ where: { id: Id } });

    if (!existing) throw new Error("Record not found");

    existing.name = LocationData.name;
    existing.latitude = LocationData.latitude;
    existing.longitude = LocationData.longitude;
    existing.radius_km = LocationData.radius_km;
    existing.description = LocationData.description ?? null;
    existing.updated_by_id = UserId;
    existing.updated_on = new Date();
    existing.status = LocationData.status;

    await location.update(Id, existing);

    // Audit
    this._AuditLogService.AuditEmitEvent({
      PerformedType: location.name,
      ActionType: LogActionEnum.Update,
      PrimaryId: [Id],
    });

    // Refresh cache
    const list = await location.find();
    await this._CacheService.Store(`${CacheEnum.Location}`, list);

    return existing;
  }

  // -----------------------------------------
  // DELETE
  // -----------------------------------------
  async Delete(Id: string) {
    const Data = await location.findOne({ where: { id: Id } });
    if (!Data) throw new Error(ResponseEnum.NotFound);

    await Data.remove();

    this._AuditLogService.AuditEmitEvent({
      PerformedType: location.name,
      ActionType: LogActionEnum.Delete,
      PrimaryId: [Id],
    });

    await this._CacheService.Remove(`${CacheEnum.Location}:${Id}`, Data);
    return true;
  }
}
