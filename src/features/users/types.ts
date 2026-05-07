export interface SysUser {
  id: number
  name: string
  status: string
  roleIds: number[]
}

export interface CreateSysUserDTO {
  name: string
  password: string
  status: string
}

export interface UpdateSysUserDTO {
  name: string
  password?: string
  status: string
}
