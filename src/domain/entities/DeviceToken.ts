import { ValidationError } from "../errors/ValidationError";
import { DevicePlatform, validateDevicePlatform } from "../value-objects/DevicePlatform";

export interface DeviceTokenProps {
  id?: string;
  userId: string;
  token: string;
  platform: DevicePlatform;
  deviceName?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateDeviceTokenProps {
  id?: string;
  userId: string;
  token: string;
  platform: string;
  deviceName?: string | null;
}

export class DeviceToken {
  public readonly id?: string;
  public readonly userId: string;
  public readonly token: string;
  public readonly platform: DevicePlatform;
  public readonly deviceName: string | null;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  private constructor(props: DeviceTokenProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.token = props.token;
    this.platform = props.platform;
    this.deviceName = props.deviceName ?? null;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(props: CreateDeviceTokenProps): DeviceToken {
    if (typeof props.userId !== "string" || props.userId.trim().length === 0) {
      throw new ValidationError("User ID is required.");
    }
    if (typeof props.token !== "string" || props.token.trim().length === 0) {
      throw new ValidationError("FCM device token is required.");
    }
    const platform = validateDevicePlatform(props.platform);
    const deviceName =
      typeof props.deviceName === "string" && props.deviceName.trim().length > 0
        ? props.deviceName.trim()
        : null;

    return new DeviceToken({
      id: props.id,
      userId: props.userId.trim(),
      token: props.token.trim(),
      platform,
      deviceName,
    });
  }

  static reconstitute(props: DeviceTokenProps): DeviceToken {
    return new DeviceToken(props);
  }
}
