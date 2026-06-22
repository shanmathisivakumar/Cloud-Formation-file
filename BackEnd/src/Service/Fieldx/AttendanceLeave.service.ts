 import { Injectable, BadRequestException } from "@nestjs/common";
import { attendance_leave } from "@Database/Table/Fieldx/attendance_leave";
import { AttendanceLeaveModel } from "@Model/Fieldx/AttendanceLeave.model";

@Injectable()
export class AttendanceLeaveService {

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;

    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  async Insert(model: AttendanceLeaveModel) {

    const latitude = parseFloat(model.latitude);
    const longitude = parseFloat(model.longitude);

    const officeLat = 12.971600;
    const officeLng = 77.594600;
    const allowedRadius = 20000;

    const distance = this.calculateDistance(
      latitude, longitude,
      officeLat, officeLng
    );

    if (distance > allowedRadius) {
      throw new BadRequestException("You are outside the allowed attendance area");
    }

    const attendance = new attendance_leave();

    attendance.user_id = model.user_id;
    attendance.days_off = model.days_off ?? false;
    attendance.leave = model.leave ?? false;
    attendance.reason = model.reason ?? null;

    attendance.status_user = "present";
    attendance.latitude = latitude.toFixed(6);
    attendance.longitude = longitude.toFixed(6);

    attendance.is_present = true;

    attendance.created_by_id = model.user_id;
    attendance.created_on = new Date();

    await attendance.save();
    return attendance;
  }

  async List(user_id: string) {
    return await attendance_leave.find({ where: { user_id } });
  }

  async ById(id: string, user_id: string) {
    return await attendance_leave.findOne({ where: { id, user_id } });
  }
}
