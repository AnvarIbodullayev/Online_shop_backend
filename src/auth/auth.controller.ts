import { BadRequestException, Body, Controller, Get, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { signUpDto } from './dto/signup.dto';
import type { Response } from 'express';
import { signInDto } from './dto/signin.dto';
import { JwtGuard } from 'src/guards/jwt.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  // signup
  @Post("signup")
  async signUp(@Body() dto: signUpDto) {
    await this.authService.signUp(dto)
    return { message: "Account created successfully" }
  }


  // signin
  @Post("signin")
  async signIn(
    @Body() dto: signInDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { access_token, refresh_token, user } = await this.authService.signIn(dto)

    // Access token (short-lived)
    res.cookie("access_token", access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000, // 15 min
    });

    // Refresh token (long-lived)
    res.cookie("refresh_token", refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });


    return { user, message: "Login successfully" }
  }


  // profile
  @UseGuards(JwtGuard)
  @Get("profile")
  profile(@Req() req: any) {
    if (req.user) {
      return { user: req.user, message: "Profile loaded" }
    } else {
      throw new BadRequestException("Sign in please")
    }
  }

  // log out
  @Post("logout")
  logOut(@Res({ passthrough: true }) res: Response) {
    // clear cookies
    res.clearCookie("access_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    })

    res.clearCookie("refresh_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    })

    return { message: "Logged out successfully" };
  }

  // refresh token
  @Post("refresh")
  async refresh(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    const refresh_token = req.cookies.refresh_token;

    if (!refresh_token) {
      throw new BadRequestException("Refresh token not found")
    }

    try {
      const payload = await this.authService.verifyRefreshToken(refresh_token);

      const newAccess_token = await this.authService.generateAccessToken(
        payload.sub,
        payload.nickname,
        payload.email
      );

      res.cookie("access_token", newAccess_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 15 * 60 * 1000, // 15 daqiqa
      })

      return { message: "Access token refreshed" }
    } catch (err) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }
  }
}
