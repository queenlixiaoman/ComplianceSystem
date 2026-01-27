import { IsString, IsNotEmpty, IsMobilePhone, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendSmsCodeDto {
  @ApiProperty({ description: '手机号', example: '13800138000' })
  @IsMobilePhone('zh-CN', {}, { message: '请输入正确的手机号' })
  phone: string;

  @ApiProperty({ description: '类型', example: 'login', enum: ['login', 'register', 'reset'] })
  @IsString()
  @IsNotEmpty()
  type: 'login' | 'register' | 'reset';
}

export class PhoneLoginDto {
  @ApiProperty({ description: '手机号', example: '13800138000' })
  @IsMobilePhone('zh-CN', {}, { message: '请输入正确的手机号' })
  phone: string;

  @ApiProperty({ description: '验证码', example: '123456' })
  @IsString()
  @Length(4, 6, { message: '验证码长度不正确' })
  code: string;
}

export class PasswordLoginDto {
  @ApiProperty({ description: '手机号', example: '13800138000' })
  @IsMobilePhone('zh-CN', {}, { message: '请输入正确的手机号' })
  phone: string;

  @ApiProperty({ description: '密码', example: '123456' })
  @IsString()
  @Length(6, 20, { message: '密码长度为6-20位' })
  password: string;
}

export class WechatLoginDto {
  @ApiProperty({ description: '微信授权code' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ description: '加密数据', required: false })
  @IsString()
  encryptedData?: string;

  @ApiProperty({ description: '加密向量', required: false })
  @IsString()
  iv?: string;
}

export class RefreshTokenDto {
  @ApiProperty({ description: '刷新令牌' })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class RegisterDto {
  @ApiProperty({ description: '企业名称' })
  @IsString()
  @IsNotEmpty({ message: '企业名称不能为空' })
  companyName: string;

  @ApiProperty({ description: '行业ID' })
  @IsNotEmpty()
  industryId: number;

  @ApiProperty({ description: '联系人姓名' })
  @IsString()
  @IsNotEmpty({ message: '联系人姓名不能为空' })
  contactName: string;

  @ApiProperty({ description: '联系人手机号' })
  @IsMobilePhone('zh-CN', {}, { message: '请输入正确的手机号' })
  contactPhone: string;

  @ApiProperty({ description: '短信验证码' })
  @IsString()
  @Length(4, 6)
  smsCode: string;
}
