export const USER_SEX_VALUES = ['male', 'female', 'unspecified'] as const;

export type UserSex = (typeof USER_SEX_VALUES)[number];
