import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException
} from '@nestjs/common'

export const ERROR = {
  INVALID_ENV: () => new Error('Invalid env'),
  MODEL_SOFT_DELETE_MISSING: (model: string) => new Error(`Model ${model} does not have soft delete`),

  MISSING_ACCESS_TOKEN: () => new UnauthorizedException({ error: 'Missing access token' }),
  INVALID_EMAIL_OR_PASSWORD: () => new UnauthorizedException({ error: 'Invalid email or password' }),
  INVALID_REFRESH_TOKEN: () => new UnauthorizedException({ error: 'Invalid refresh token' }),
  GOOGLE_LOGIN_CANCELED: () =>
    new UnauthorizedException({ error: 'Google login was canceled or is invalid. Please try again' }),
  UNAUTHORIZED: () => new UnauthorizedException('Unauthorized'),
  UNAUTHORIZED_WITH_MESSAGE: (message: string) => new UnauthorizedException({ error: message }),

  ACCESS_DENIED: () => new ForbiddenException({ error: 'Access denied' }),
  USER_BANNED: () => new ForbiddenException({ error: 'User has been banned' }),
  USERID_MISMATCH: () => new ForbiddenException({ error: 'UserId mismatch between tokens' }),
  CANNOT_DELETE_SYSTEM_ROLE: () => new ForbiddenException({ error: 'Cannot delete system role' }),
  CANNOT_MODIFY_SYSTEM_ROLE: () => new ForbiddenException({ error: 'Cannot modify system role' }),
  CANNOT_UPDATE_YOURSELF: () => new ForbiddenException({ error: 'Cannot update yourself' }),
  CANNOT_DELETE_YOURSELF: () => new ForbiddenException({ error: 'Cannot delete yourself' }),
  INVALID_INVITE: () => new ForbiddenException({ error: 'Invalid invite' }),
  CANNOT_UPDATE_OWNER: () => new ForbiddenException({ error: 'Cannot update owner' }),
  CANNOT_DELETE_OWNER: () => new ForbiddenException({ error: 'Cannot delete owner' }),
  SHOP_MEMBER_FORBIDDEN: () =>
    new ForbiddenException({ error: 'You are not allowed to access members outside your shop' }),
  PRODUCT_FORBIDDEN: () => new ForbiddenException({ error: 'Cannot access products from another shop' }),
  CART_ITEM_FORBIDDEN: () => new ForbiddenException({ error: 'You do not have permission to update this cart item' }),

  EMAIL_ALREADY_EXISTS: () => new UnprocessableEntityException({ error: { email: 'Email already exists' } }),
  EMAIL_NOT_FOUND: () => new UnprocessableEntityException({ error: { email: 'Email not found' } }),
  INVALID_CODE: () => new UnprocessableEntityException({ error: { code: 'Invalid code' } }),
  CODE_EXPIRED: () => new UnprocessableEntityException({ error: { code: 'Code has expired' } }),
  INVALID_TOTP_CODE: () => new UnprocessableEntityException({ error: { totpCode: 'Invalid totpCode' } }),
  CURRENT_PASSWORD_INCORRECT: () => new UnprocessableEntityException({ error: 'Current password is incorrect' }),
  NAME_ALREADY_EXISTS: () => new UnprocessableEntityException({ error: { name: 'Name already exists' } }),
  PATH_METHOD_ALREADY_EXISTS: () =>
    new UnprocessableEntityException({
      error: {
        path: 'Path-Method already exists',
        method: 'Path-Method already exists'
      }
    }),

  DEVICE_NOT_FOUND: () => new NotFoundException({ error: 'Device not found' }),
  PERMISSION_NOT_FOUND: () => new NotFoundException({ error: 'Permission not found' }),
  USER_NOT_FOUND: () => new NotFoundException({ error: 'User not found' }),
  ROLE_NOT_FOUND: () => new NotFoundException({ error: 'Role not found' }),
  SHOP_ROLE_NOT_FOUND: () => new NotFoundException({ error: 'Shop role not found' }),
  SHOP_NOT_FOUND: () => new NotFoundException({ error: 'Shop not found' }),
  BRAND_NOT_FOUND: () => new NotFoundException({ error: 'Brand not found' }),
  CATEGORY_NOT_FOUND: () => new NotFoundException({ error: 'Category not found' }),
  SHOP_MEMBER_NOT_FOUND: () => new NotFoundException({ error: 'Shop member not found' }),
  PRODUCT_NOT_FOUND: () => new NotFoundException({ error: 'Product not found' }),
  CART_ITEM_NOT_FOUND: () => new NotFoundException({ error: 'Cart item not found' }),
  SKU_NOT_FOUND: () => new NotFoundException({ error: 'Sku not found' }),
  ORDER_NOT_FOUND: () => new NotFoundException({ error: 'Order not found' }),
  PAYMENT_NOT_FOUND: () => new NotFoundException({ error: 'Payment not found' }),

  TWO_FA_ALREADY_ENABLED: () => new BadRequestException({ error: '2FA is already enabled' }),
  TWO_FA_NOT_ENABLED: () => new BadRequestException({ error: '2FA is not enabled' }),
  INVALID_PERMISSION_IDS: () => new BadRequestException({ error: 'Invalid permissionIds' }),
  INVALID_ROLE_ID: () => new BadRequestException({ error: 'Invalid roleId' }),
  EMAIL_SENDING_FAILED: () => new BadRequestException({ error: 'Email sending failed' }),
  INVALID_PARENT_CATEGORY: () => new BadRequestException({ error: 'Parent category is invalid' }),
  INVALID_SHOP_OR_USER_OR_SHOP_ROLE: () => new BadRequestException({ error: 'Invalid shop or user or shopRole' }),
  INVALID_SHOP_ID: () => new BadRequestException({ error: 'Invalid shopId' }),
  USER_ALREADY_MEMBER: () => new BadRequestException({ error: 'User is already a member of this shop' }),
  CANNOT_INVITE_OWNER_ROLE: () => new BadRequestException({ error: 'Cannot invite user with owner role' }),
  INVALID_SHOP_ROLE_ID: () => new BadRequestException({ error: 'Invalid shopRoleId' }),
  CREATE_PRODUCT_ERROR: () => new BadRequestException({ error: 'Create product error' }),
  UPDATED_PRODUCT_ERROR: () => new BadRequestException({ error: 'Update product error' }),
  INSUFFICIENT_STOCK: () => new BadRequestException({ error: 'Not enough stock available' }),
  ORDER_CANNOT_CANCEL: () => new BadRequestException({ error: 'Only pending orders can be cancelled' }),

  ROLE_ASSIGNED_TO_USERS: () => new ConflictException({ error: 'Role is currently assigned to users' }),
  SHOP_MEMBER_ALREADY_EXISTS: () => new ConflictException({ error: 'Shop member alredy exist' })
}
