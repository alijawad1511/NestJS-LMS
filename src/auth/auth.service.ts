import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import { RegisterUserDto } from './dto/register-user.dto';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LoginUserDto } from './dto/login-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async registerUser(registerUserDto: RegisterUserDto) {
    // Hash the password
    const saltRounds = 10;
    const hash = await bcrypt.hash(registerUserDto.password, saltRounds);
    const result = await this.userService.createUser({
      ...registerUserDto,
      password: hash,
    });

    // Generate JWT token
    const payload = {
      sub: result._id,
      username: result.username,
    };

    const token = await this.jwtService.signAsync(payload);
    return token;
  }

  async loginUser(loginUserDto: LoginUserDto) {
    // Get user by email from the database
    const user = await this.userService.findUserByEmail(loginUserDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Compare password with hashed password from the database
    const isPasswordValid = await bcrypt.compare(
      loginUserDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = {
      sub: user._id,
      username: user.username,
    };

    const token = await this.jwtService.signAsync(payload);
    return token;
  }
}
