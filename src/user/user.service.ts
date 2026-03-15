import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { RegisterUserDto } from 'src/auth/dto/register-user.dto';
import { User } from './schemas/user.schema';
import { Model } from 'mongoose';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async createUser(user: RegisterUserDto) {
    // Create new user in the databse
    try {
      const newuser = await this.userModel.create({
        firstname: user.firstname,
        lastname: user.lastname,
        username: user.username,
        email: user.email,
        password: user.password,
      });

      return newuser;
    } catch (error: any) {
      const DUPLICATE_KEY_ERROR = 11000;

      if (error.code === DUPLICATE_KEY_ERROR) {
        throw new ConflictException(`username or email already exists`);
      }

      throw error;
    }
  }

  async findUserByEmail(email: string) {
    try {
      const user = await this.userModel.findOne({ email });
      return user;
    } catch (error: any) {
      console.error(error);
      throw error;
    }
  }

  async getUserById(id: string) {
    try {
      const user = await this.userModel.findById(id).select('-password');
      if (!user) {
        throw new NotFoundException('User not found');
      }

      return user;
    } catch (error: any) {
      console.error(error);
      throw error;
    }
  }
}
