import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { signupValidation, loginValidation, handleValidationErrors } from '../middleware/validators';
import { sendAdminNewSignupNotification } from '../services/resend';

const router = Router();

router.post('/signup', signupValidation, handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return errorResponse(res, 'Email already registered', 400);
    }

    const user = await User.create({
      email: email.toLowerCase(),
      password,
      role: 'client',
      status: 'pending',
    });

    sendAdminNewSignupNotification({ email }).catch(console.error);

    return successResponse(res, 'Account created successfully. Pending admin approval.', {
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    }, 201);
  } catch (error) {
    console.error('Signup error:', error);
    return errorResponse(res, 'Error creating account', 500);
  }
});

router.post('/login', loginValidation, handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    if (user.status !== 'approved') {
      if (user.status === 'pending') {
        return errorResponse(res, 'Your account is pending approval', 403);
      }
      if (user.status === 'rejected') {
        return errorResponse(res, 'Your account has been rejected', 403);
      }
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return errorResponse(res, 'JWT secret not configured', 500);
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      jwtSecret,
      { expiresIn: '7d' }
    );

    return successResponse(res, 'Login successful', {
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return errorResponse(res, 'Error during login', 500);
  }
});

export default router;
