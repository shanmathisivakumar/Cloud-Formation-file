import { Body, Controller, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@Helper/Common.helper";
import { ResponseEnum } from "@Helper/Enum/ResponseEnum";
import { LocationService } from "@Root/Service/Admin/Location.service";
import { LocationModel } from "@Model/Admin/Location.model";
import { AuthGuard } from "@nestjs/passport";

import { JWTAuthController } from "../JWTAuth.controller";

@Controller({ path: "Location", version: "1" })
@ApiTags("Location")
export class LocationController extends JWTAuthController {
  constructor(private _LocationService: LocationService) {
    super(); 
  }

  // --------------------------
  // GET ALL LOCATIONS
  // --------------------------
  @Get('Get')
  async Get() {
    const list = await this._LocationService.GetAll();
    return {
      type: ResponseEnum.Success,
      data: list
    };
  }

  // --------------------------
  // INSERT LOCATION
  // --------------------------
  @Post('Insert')
  async Insert(
    @Body() LocationData: LocationModel,
    @CurrentUser() UserId?: string
  ) {
    const FinalUserId = UserId || "0";

    const newLocation = await this._LocationService.Insert(LocationData, FinalUserId);

    return {
      type: ResponseEnum.Success,
      message: ResponseEnum.Created,
      data: newLocation
    };
  }

  // --------------------------
  // UPDATE LOCATION
  // --------------------------
  @Patch('Update')
  async Update(
    @Body() LocationData: LocationModel,
    @CurrentUser() UserId?: string
  ) {
    if (!LocationData.id) {
      throw new Error("Location ID is required for update");
    }

    const FinalUserId = UserId || "0";

    const updatedLocation = await this._LocationService.Update(
      LocationData.id.toString(),
      LocationData,
      FinalUserId
    );

    return {
      type: ResponseEnum.Success,
      message: ResponseEnum.Updated,
      data: updatedLocation
    };
  }
}
