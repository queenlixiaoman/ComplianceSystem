import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SendSmsCodeDto, PhoneLoginDto, PasswordLoginDto, RegisterDto, RefreshTokenDto } from './dto/auth.dto';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('认证')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('sms-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '发送短信验证码' })
  @ApiResponse({ status: 200, description: '验证码发送成功' })
  async sendSmsCode(@Body() dto: SendSmsCodeDto) {
    const result = await this.authService.sendSmsCode(dto);
    return {
      code: 0,
      message: '验证码已发送',
      data: result,
    };
  }

  @Public()
  @Post('login/phone')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '手机号登录' })
  @ApiResponse({ status: 200, description: '登录成功' })
  async loginByPhone(@Body() dto: PhoneLoginDto) {
    const result = await this.authService.loginByPhone(dto);
    return {
      code: 0,
      message: '登录成功',
      data: result,
    };
  }

  @Public()
  @Post('login/password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '密码登录' })
  @ApiResponse({ status: 200, description: '登录成功' })
  async loginByPassword(@Body() dto: PasswordLoginDto) {
    const result = await this.authService.loginByPassword(dto);
    return {
      code: 0,
      message: '登录成功',
      data: result,
    };
  }

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '企业注册' })
  @ApiResponse({ status: 200, description: '注册成功' })
  async register(@Body() dto: RegisterDto) {
    const result = await this.authService.register(dto);
    return {
      code: 0,
      message: '注册成功',
      data: result,
    };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '刷新Token' })
  @ApiResponse({ status: 200, description: '刷新成功' })
  async refreshToken(@Body() dto: RefreshTokenDto) {
    const result = await this.authService.refreshToken(dto);
    return {
      code: 0,
      data: result,
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '退出登录' })
  @ApiResponse({ status: 200, description: '退出成功' })
  async logout() {
    // JWT无状态，客户端删除Token即可
    return {
      code: 0,
      message: '退出成功',
    };
  }
}
