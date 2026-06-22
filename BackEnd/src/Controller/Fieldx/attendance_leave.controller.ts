import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { AttendanceLeaveService } from "@Service/Fieldx/AttendanceLeave.service";
import { AttendanceLeaveModel } from "@Model/Fieldx/AttendanceLeave.model";
import { JWTAuthController } from "@Controller/JWTAuth.controller";
import { ResponseEnum } from "@Helper/Enum/ResponseEnum";

@ApiTags("Attendance")
@Controller({ path: "Attendance", version: "1" })
export class AttendanceLeaveController extends JWTAuthController {
  constructor(private _AttendanceService: AttendanceLeaveService) {
    super();
  }

  @Post("Insert")
  @ApiBody({
    schema: {
      example: {
        user_id: "",
        days_off: false,
        leave: false,
        reason: "Reached office",
        latitude: "12.971600",
        longitude: "77.594600"
      }
    }
  })
  async Insert(@Body() model: AttendanceLeaveModel) {
    const data = await this._AttendanceService.Insert(model);
    return this.SendResponse(ResponseEnum.Success, ResponseEnum.Created, data.id);
  }

  @Get("List/:user_id")
  async List(@Param("user_id") user_id: string) {
    const data = await this._AttendanceService.List(user_id);
    return this.SendResponseData(data);
  }

  @Get("ById/:id/:user_id")
  async ById(@Param("id") id: string, @Param("user_id") user_id: string) {
    const data = await this._AttendanceService.ById(id, user_id);
    return this.SendResponseData(data);
  }
}
