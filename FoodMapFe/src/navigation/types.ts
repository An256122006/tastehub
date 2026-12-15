import type { Users } from '../api/typeApi'

export type RootStackParamList = {
  Main: { users?: Users | null } | undefined;
  Login: undefined;
  Map: undefined;
  Profile:{users?:Users|null} | undefined;
  RegisterPhone:undefined;
  RegisterVerifySms:{phone:string}
  RegisterProfile:{phone:string}
  PersonalInfo:{users?:Users|null} | undefined;
};
export type RootStackParam = {}
